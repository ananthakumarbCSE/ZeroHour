import express from "express";
import path from "path";
import dotenv from "dotenv";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import { GoogleGenAI, Type } from "@google/genai";
import cors from "cors";
import sqlite3 from "sqlite3";
import { open } from "sqlite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || "zerohour-default-secret-change-me";

let dbInstance: any = null;

// Adapter to simulate `pg` pool API so we don't have to rewrite all routes
const pool = {
  connect: async () => ({
    query: async (sql: string, params: any[] = []) => pool.query(sql, params),
    release: () => {}
  }),
  query: async (sql: string, params: any[] = []) => {
    if (!dbInstance) throw new Error("Database not initialized");
    // Convert Postgres $1, $2 to SQLite ?
    const sqliteSql = sql.replace(/\$\d+/g, '?');
    
    const isSelect = sqliteSql.trim().toUpperCase().startsWith("SELECT") || sqliteSql.toUpperCase().includes("RETURNING");
    
    if (isSelect) {
      const rows = await dbInstance.all(sqliteSql, params);
      return { rows, rowCount: rows.length };
    } else {
      const result = await dbInstance.run(sqliteSql, params);
      return { rows: [], rowCount: result.changes };
    }
  }
};

let isDbConnected = false;

// User payload type for JWT
interface TokenPayload {
  userId: number;
  email: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: TokenPayload;
    }
  }
}

// Crypto password helper functions
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  const testHash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(testHash, "hex"));
}

// Authentication Middleware
const authenticateToken = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" });
    }
    req.user = decoded as TokenPayload;
    next();
  });
};

// Initialize Gemini SDK with User-Agent header for telemetry
const defaultAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy-key-for-development",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    }
  }
});

// Dynamic AI client resolver based on user credentials
const getAiClientForUser = async (userId?: number): Promise<GoogleGenAI> => {
  // Always use the backend's shared Gemini API key configuration.
  return defaultAi;
};

// Initialize database schema tables
const initDb = async () => {
  console.log("Initializing SQLite database...");
  try {
    dbInstance = await open({
      filename: './database.sqlite',
      driver: sqlite3.Database
    });
    isDbConnected = true;

    // Create tables using SQLite compatible syntax
    await dbInstance.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        onboarded BOOLEAN DEFAULT 0,
        focus TEXT,
        peak_hours TEXT,
        api_key TEXT,
        ai_tone TEXT DEFAULT 'analytical',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        deadline DATETIME NOT NULL,
        category TEXT NOT NULL,
        urgency_score INTEGER DEFAULT 5,
        importance_score INTEGER DEFAULT 5,
        estimated_effort_minutes INTEGER DEFAULT 60,
        status TEXT DEFAULT 'pending',
        risk_level TEXT DEFAULT 'normal',
        delegated_to TEXT,
        delegatable BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS subtasks (
        id TEXT PRIMARY KEY,
        task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        done BOOLEAN DEFAULT 0,
        micro_deadline TEXT NOT NULL,
        delegated_to TEXT,
        delegatable BOOLEAN DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS schedule_blocks (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        task_id TEXT,
        task_title TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        reason TEXT
      );

      CREATE TABLE IF NOT EXISTS habits (
        id TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        frequency TEXT DEFAULT 'daily',
        streak INTEGER DEFAULT 0,
        history TEXT DEFAULT '{}'
      );
    `);
    console.log("Database tables initialized successfully.");
  } catch (error) {
    console.error("Database initialization failed:", error);
    isDbConnected = false;
  }
};

// ==========================================
// AUTHENTICATION & PROFILE ENDPOINTS
// ==========================================

app.post("/api/auth/register", async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    const password_hash = hashPassword(password);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, onboarded, focus, peak_hours as "peakHours", ai_tone as "aiTone"`,
      [name, email, password_hash]
    );

    const user = result.rows[0];
    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "30d" });

    res.status(201).json({ token, user });
  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(400).json({ error: "Email is already registered" });
    }
    console.error("Registration error:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const result = await pool.query(
      `SELECT id, name, email, password_hash, onboarded, focus, peak_hours as "peakHours", ai_tone as "aiTone"
       FROM users WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = result.rows[0];
    if (!verifyPassword(password, user.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "30d" });

    delete user.password_hash;
    res.json({ token, user });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

app.get("/api/auth/me", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const result = await pool.query(
      `SELECT id, name, email, onboarded, focus, peak_hours as "peakHours", ai_tone as "aiTone"
       FROM users WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Fetch current user error:", error);
    res.status(500).json({ error: "Failed to verify session" });
  }
});

app.post("/api/auth/onboarding", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const { name, focus, peakHours } = req.body;

    await pool.query(
      "UPDATE users SET name = $1, focus = $2, peak_hours = $3, onboarded = true WHERE id = $4",
      [name, focus, peakHours, userId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error("Onboarding setup error:", error);
    res.status(500).json({ error: "Failed to store onboarding details" });
  }
});

app.post("/api/auth/settings", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const { aiTone } = req.body;

    await pool.query(
      "UPDATE users SET ai_tone = $1 WHERE id = $2",
      [aiTone, userId]
    );

    res.json({ success: true });
  } catch (error) {
    console.error("Settings setup error:", error);
    res.status(500).json({ error: "Failed to update profile settings" });
  }
});

// ==========================================
// TASKS & SUBTASKS CRUD ENDPOINTS
// ==========================================

app.get("/api/tasks", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const tasksRes = await pool.query(
      `SELECT id, title, deadline, category, urgency_score as "urgencyScore",
              importance_score as "importanceScore", estimated_effort_minutes as "estimatedEffortMinutes",
              status, risk_level as "riskLevel", delegated_to as "delegatedTo", delegatable, created_at as "createdAt"
       FROM tasks WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );

    const tasks = tasksRes.rows;
    if (tasks.length === 0) {
      return res.json([]);
    }

    const taskIds = tasks.map((t) => t.id);
    const subtasksRes = await pool.query(
      `SELECT id, task_id as "parentId", title, done, micro_deadline as "microDeadline",
              delegated_to as "delegatedTo", delegatable
       FROM subtasks WHERE task_id = ANY($1)`,
      [taskIds]
    );

    const subtasksByTaskId: { [key: string]: any[] } = {};
    subtasksRes.rows.forEach((sub) => {
      if (!subtasksByTaskId[sub.parentId]) {
        subtasksByTaskId[sub.parentId] = [];
      }
      subtasksByTaskId[sub.parentId].push(sub);
    });

    tasks.forEach((t) => {
      t.subtasks = subtasksByTaskId[t.id] || [];
    });

    res.json(tasks);
  } catch (error) {
    console.error("Fetch tasks error:", error);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

app.post("/api/tasks", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const userId = req.user?.userId;
    const {
      id,
      title,
      deadline,
      category,
      urgencyScore,
      importanceScore,
      estimatedEffortMinutes,
      status,
      riskLevel,
      subtasks,
      delegatedTo,
      delegatable,
      createdAt
    } = req.body;

    await client.query(
      `INSERT INTO tasks (id, user_id, title, deadline, category, urgency_score, importance_score, estimated_effort_minutes, status, risk_level, delegated_to, delegatable, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [id, userId, title, deadline, category, urgencyScore, importanceScore, estimatedEffortMinutes, status, riskLevel, delegatedTo, delegatable, createdAt]
    );

    if (subtasks && subtasks.length > 0) {
      for (const sub of subtasks) {
        await client.query(
          `INSERT INTO subtasks (id, task_id, title, done, micro_deadline, delegated_to, delegatable)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [sub.id, id, sub.title, sub.done, sub.microDeadline, sub.delegatedTo, sub.delegatable]
        );
      }
    }

    await client.query("COMMIT");
    res.status(201).json({ success: true });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create task error:", error);
    res.status(500).json({ error: "Failed to create task" });
  } finally {
    client.release();
  }
});

app.put("/api/tasks/:id", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const userId = req.user?.userId;
    const taskId = req.params.id;
    const {
      title,
      deadline,
      category,
      urgencyScore,
      importanceScore,
      estimatedEffortMinutes,
      status,
      riskLevel,
      subtasks,
      delegatedTo,
      delegatable
    } = req.body;

    const checkRes = await client.query("SELECT id FROM tasks WHERE id = $1 AND user_id = $2", [taskId, userId]);
    if (checkRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Task not found" });
    }

    await client.query(
      `UPDATE tasks SET title = $1, deadline = $2, category = $3, urgency_score = $4, importance_score = $5,
                        estimated_effort_minutes = $6, status = $7, risk_level = $8, delegated_to = $9, delegatable = $10
       WHERE id = $11 AND user_id = $12`,
      [title, deadline, category, urgencyScore, importanceScore, estimatedEffortMinutes, status, riskLevel, delegatedTo, delegatable, taskId, userId]
    );

    await client.query("DELETE FROM subtasks WHERE task_id = $1", [taskId]);

    if (subtasks && subtasks.length > 0) {
      for (const sub of subtasks) {
        await client.query(
          `INSERT INTO subtasks (id, task_id, title, done, micro_deadline, delegated_to, delegatable)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [sub.id, taskId, sub.title, sub.done, sub.microDeadline, sub.delegatedTo, sub.delegatable]
        );
      }
    }

    await client.query("COMMIT");
    res.json({ success: true });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Update task error:", error);
    res.status(500).json({ error: "Failed to update task" });
  } finally {
    client.release();
  }
});

app.delete("/api/tasks/:id", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const taskId = req.params.id;

    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 AND user_id = $2",
      [taskId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Delete task error:", error);
    res.status(500).json({ error: "Failed to delete task" });
  }
});

// ==========================================
// HABITS CRUD ENDPOINTS
// ==========================================

app.get("/api/habits", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const habitsRes = await pool.query(
      "SELECT id, title, frequency, streak, history FROM habits WHERE user_id = $1",
      [userId]
    );
    res.json(habitsRes.rows);
  } catch (error) {
    console.error("Fetch habits error:", error);
    res.status(500).json({ error: "Failed to fetch habits" });
  }
});

app.post("/api/habits", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const { id, title, frequency, streak, history } = req.body;

    await pool.query(
      "INSERT INTO habits (id, user_id, title, frequency, streak, history) VALUES ($1, $2, $3, $4, $5, $6)",
      [id, userId, title, frequency, streak, JSON.stringify(history || {})]
    );

    res.status(201).json({ success: true });
  } catch (error) {
    console.error("Create habit error:", error);
    res.status(500).json({ error: "Failed to create habit" });
  }
});

app.put("/api/habits/:id", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const habitId = req.params.id;
    const { streak, history } = req.body;

    const result = await pool.query(
      "UPDATE habits SET streak = $1, history = $2 WHERE id = $3 AND user_id = $4",
      [streak, JSON.stringify(history || {}), habitId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Habit not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Update habit error:", error);
    res.status(500).json({ error: "Failed to update habit" });
  }
});

app.delete("/api/habits/:id", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const habitId = req.params.id;

    const result = await pool.query(
      "DELETE FROM habits WHERE id = $1 AND user_id = $2",
      [habitId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Habit not found" });
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Delete habit error:", error);
    res.status(500).json({ error: "Failed to delete habit" });
  }
});

// ==========================================
// SCHEDULE BLOCKS SYNC ENDPOINTS
// ==========================================

app.get("/api/schedule", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  try {
    const userId = req.user?.userId;
    const scheduleRes = await pool.query(
      `SELECT id, task_id as "taskId", task_title as "taskTitle", start_time as "start", end_time as "end", reason
       FROM schedule_blocks WHERE user_id = $1`,
      [userId]
    );
    res.json(scheduleRes.rows);
  } catch (error) {
    console.error("Fetch schedule error:", error);
    res.status(500).json({ error: "Failed to fetch schedule" });
  }
});

app.post("/api/schedule", authenticateToken, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "Database not configured" });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const userId = req.user?.userId;
    const { blocks } = req.body;

    await client.query("DELETE FROM schedule_blocks WHERE user_id = $1", [userId]);

    if (blocks && blocks.length > 0) {
      for (const block of blocks) {
        await client.query(
          `INSERT INTO schedule_blocks (id, user_id, task_id, task_title, start_time, end_time, reason)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [block.id, userId, block.taskId, block.taskTitle, block.start, block.end, block.reason]
        );
      }
    }

    await client.query("COMMIT");
    res.json({ success: true });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Sync schedule error:", error);
    res.status(500).json({ error: "Failed to sync schedule" });
  } finally {
    client.release();
  }
});

// ==========================================
// SMART CAPTURE ENDPOINT
// ==========================================
app.post("/api/gemini/parse-task", authenticateToken, async (req, res) => {
  try {
    const { userInput, currentTime } = req.body;
    if (!userInput) {
      return res.status(400).json({ error: "No input provided" });
    }

    const systemPrompt = `You are the ZeroHour Smart Capture assistant. Analyze the user's natural language task description and extract structured schedule/priority values. The current standard local time is ${currentTime || new Date().toISOString()}.
Generate a realistic category (e.g., "Academics", "Work", "Personal", "Health"), urgency_score (1-10), importance_score (1-10), and estimated_effort_minutes.
Also create a sequence of logical subtasks with realistic micro_deadlines before the final deadline to help them finish the task successfully.`;

    const clientAi = await getAiClientForUser(req.user?.userId);
    const response = await clientAi.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Task description: "${userInput}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Extracted clear name of the task" },
            deadline: { type: Type.STRING, description: "Calculated ISO 8601 datetime string for when this is due. Reference current time to resolve days of next week." },
            estimated_effort_minutes: { type: Type.INTEGER, description: "Estimated total minutes needed to actually complete" },
            category: { type: Type.STRING, description: "Category like Work, Academics, Personal, Health" },
            urgency_score: { type: Type.INTEGER, description: "Urgency from 1 (lowest) to 10 (highest)" },
            importance_score: { type: Type.INTEGER, description: "Importance from 1 (lowest) to 10 (highest)" },
            subtasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Actionable concrete step name" },
                  micro_deadline: { type: Type.STRING, description: "ISO 8601 or relative date phrase for when this subtask should be finished" }
                },
                required: ["title", "micro_deadline"]
              }
            }
          },
          required: ["title", "deadline", "estimated_effort_minutes", "category", "urgency_score", "importance_score", "subtasks"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Parse task error:", error);
    res.status(500).json({ error: error.message || "Failed to parse task" });
  }
});

// ==========================================
// DAY PLANNER ENDPOINT
// ==========================================
app.post("/api/gemini/plan-day", authenticateToken, async (req, res) => {
  try {
    const { tasks, currentTime, freeSlots } = req.body;

    const prompt = `Tasks available:\n${JSON.stringify(tasks, null, 2)}\n\nCurrent local time: ${currentTime}. Free planning range: ${freeSlots || "9:00 AM to 10:00 PM"}.
Schedule and budget dedicated focus blocks for the tasks. Do not schedule if they are already completed. 
Map a focus block with start/end time. Provide the parent task id and title, and a succinct, professional explanation of why you scheduled it at this time slot (e.g. "Optimal deep-work block before your afternoon classes when cognitive load is light").`;

    const clientAi = await getAiClientForUser(req.user?.userId);
    const response = await clientAi.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are the ZeroHour Day Scheduler. Create ordered schedule blocks with realistic timing, focused on active deadlines.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            blocks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  taskId: { type: Type.STRING, description: "Task ID that this focus block belongs to" },
                  taskTitle: { type: Type.STRING, description: "Task title" },
                  start: { type: Type.STRING, description: "HH:MM format of the focus start, e.g. '10:00' or '14:30'" },
                  end: { type: Type.STRING, description: "HH:MM format of the focus end, e.g. '11:30' or '16:00'" },
                  reason: { type: Type.STRING, description: "Brief high-yield explanation for this placement" }
                },
                required: ["taskId", "taskTitle", "start", "end", "reason"]
              }
            }
          },
          required: ["blocks"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Day planner error:", error);
    res.status(500).json({ error: error.message || "Failed to plan day" });
  }
});

// ==========================================
// CRISIS MODE ENDPOINT
// ==========================================
app.post("/api/gemini/crisis-recovery", authenticateToken, async (req, res) => {
  try {
    const { task, timeRemainingStr, estimatedRemainingStr } = req.body;

    const systemPrompt = `You are the ZeroHour Crisis Response Officer. This task is officially AT RISK. Time-remaining (${timeRemainingStr}) is less than estimated-effort-remaining (${estimatedRemainingStr}) with safety margins.
You must construct an aggressive, high-efficiency 'Recovery Plan' (3 to 4 sequential bullet-point steps to save the task) and draft a prompt, polite communication artifact asking for help or a short extension from your counterpart (prof, lead, or teammate).`;

    const clientAi = await getAiClientForUser(req.user?.userId);
    const response = await clientAi.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Task details:\n${JSON.stringify(task, null, 2)}\nTime remaining: ${timeRemainingStr}\nWork remaining: ${estimatedRemainingStr}`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recoveryPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING, description: "A crisp, action-oriented direct step" },
              description: "A 3-step action layout to save the project"
            },
            draftMessage: {
              type: Type.OBJECT,
              properties: {
                channel: { type: Type.STRING, description: "Suggested medium: email or slack" },
                recipient: { type: Type.STRING, description: "E.g. Professor, Manager, Teammate" },
                subject: { type: Type.STRING, description: "Subject line or channel header" },
                message: { type: Type.STRING, description: "Editable markdown-styled draft of the extension request. Make it respectful, detailed, proposing a precise updated deadline." }
              },
              required: ["channel", "recipient", "subject", "message"]
            }
          },
          required: ["recoveryPlan", "draftMessage"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Crisis recovery error:", error);
    res.status(500).json({ error: error.message || "Failed to create recovery plan" });
  }
});

// ==========================================
// VOICE CO-PILOT ENDPOINT
// ==========================================
app.post("/api/gemini/voice-copilot", authenticateToken, async (req, res) => {
  try {
    const { transcript, tasks, currentTime } = req.body;

    const systemPrompt = `You are ZeroHour's Voice Co-Pilot. A calm, highly proactive, brief, and action-oriented voice assistant. 
Review the user's transcript and current task state. Detect if they are asking to:
- Add a new task (e.g. "I have a gym session at 4pm" or "remind me to finish slides by tonight")
- Push/delay a task deadline (e.g. "push my essay deadline" or "give me more time for ML assignment")
- Mark a task complete (e.g. "ML project is completed")
- Simply asking what to focus on right now.

Always end your response by proposing ONE elegant, concrete next action. Speak concisely.`;

    const clientAi = await getAiClientForUser(req.user?.userId);
    const response = await clientAi.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Transcript: "${transcript}"\nTasks: ${JSON.stringify(tasks, null, 2)}\nCurrent Time: ${currentTime}`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            spokenResponse: { type: Type.STRING, description: "Concise, comforting, and prompt-oriented spoken dialogue response. Word count under 50 words absolute." },
            action: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, description: "Either 'add_task', 'push_deadline', 'complete_task', or 'none'" },
                taskTitle: { type: Type.STRING, description: "Proposed title of the newly created task (if type is add_task)" },
                deadlinePushHours: { type: Type.NUMBER, description: "Number of hours to push the deadline by (if type is push_deadline)" },
                taskId: { type: Type.STRING, description: "The ID of the target task to modify (if push_deadline or complete_task)" }
              },
              required: ["type"]
            }
          },
          required: ["spokenResponse", "action"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Voice co-pilot error:", error);
    res.status(500).json({ error: error.message || "Failed to interact with voice" });
  }
});

// ==========================================
// DELEGATION WORKFLOW ENDPOINT
// ==========================================
app.post("/api/gemini/delegate", authenticateToken, async (req, res) => {
  try {
    const { task, subtask, recipient, currentTime } = req.body;

    const systemPrompt = `You are the ZeroHour Intelligent Delegation Specialist. 
Our user wants to delegate a task or subtask to a teammate because their cognitive bandwidth is occupied with other priorities.
Analyze the task/subtask context and suggest 3 highly realistic, industry-relevant suggested recipients if none is provided.
Then, draft a highly specific, polite, and detail-rich delegation communication in the user's voice outlining the task title, its deadline, estimated effort, and any necessary expectations to get the task successfully done.
Format the output in full JSON compliance. Reference current time: ${currentTime}.`;

    const clientAi = await getAiClientForUser(req.user?.userId);
    const response = await clientAi.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Task Context: ${JSON.stringify(task, null, 2)}\nSubtask Context: ${subtask ? JSON.stringify(subtask, null, 2) : "None (delegating the complete task)"}\nUser's designated recipient: ${recipient || "None (Choose or suggest the best match)"}`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedRecipients: {
              type: Type.ARRAY,
              items: { type: Type.STRING, description: "A realistic title/role, e.g. - Alex (Lead Developer), Taylor (Project Manager), Sam (Research Teammate)" }
            },
            draftMessage: {
              type: Type.OBJECT,
              properties: {
                recipient: { type: Type.STRING, description: "The final selected recipient/role" },
                channel: { type: Type.STRING, description: "Best channel: 'slack', 'email', or 'teams'" },
                subject: { type: Type.STRING, description: "Subject/topic header if email" },
                message: { type: Type.STRING, description: "Drafted polite message contextually outlining what needs to be completed, the deadline, standard expectations, and asking for their help." }
              },
              required: ["recipient", "channel", "subject", "message"]
            }
          },
          required: ["suggestedRecipients", "draftMessage"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (error: any) {
    console.error("Delegation builder error:", error);
    res.status(500).json({ error: error.message || "Failed to generate delegation plan" });
  }
});

// Server API health check
app.get("/", (req, res) => {
  res.json({ 
    service: "ZeroHour Backend API",
    version: "1.0.0",
    status: "running",
    endpoints: {
      auth: "/api/auth/login, /api/auth/register, /api/auth/me, /api/auth/onboarding, /api/auth/settings",
      tasks: "/api/tasks, /api/tasks/:id",
      habits: "/api/habits, /api/habits/:id",
      schedule: "/api/schedule",
      health: "/api/health"
    },
    frontend: "http://localhost:5174"
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "ZeroHour Secure API Server", database: pool ? "connected" : "disabled" });
});

const startServer = async () => {
  // Sync DB schema first
  await initDb();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ZeroHour Backend] Server listening at http://localhost:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("Failed to start ZeroHour backend server:", err);
});

