import dotenv from "dotenv";
import mongoose from "mongoose";
import { format, subDays, startOfDay, addHours, addMinutes } from "date-fns";

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      MONGO_URI: string;
    }
  }
}

dotenv.config({ path: ".env" });

const MONGO_URI = process.env.MONGO_URI;
const EMAIL = "alex@ai-tracker.com";
const PASSWORD = "password123";
const NAME = "Alex Rivera";

const HABITS = [
  {
    name: "Drink 2L of water",
    description: "Stay hydrated throughout the day.",
    category: "Health",
    frequency: "daily",
    targetDays: 7,
    color: "#0ea5e9",
    icon: "💧",
    probability: 0.95,
    createdDaysAgo: 89,
    typicalHour: 8,
  },
  {
    name: "Morning run",
    description: "30-minute run before breakfast.",
    category: "Fitness",
    frequency: "daily",
    targetDays: 5,
    color: "#ef4444",
    icon: "🏃",
    probability: 0.7,
    pattern: "weekdays" as const,
    brokeStreakAt: 20,
    createdDaysAgo: 85,
    typicalHour: 6,
  },
  {
    name: "Read 20 minutes",
    description: "Fiction or non-fiction, no phone.",
    category: "Learning",
    frequency: "daily",
    targetDays: 7,
    color: "#6366f1",
    icon: "📚",
    probability: 0.82,
    createdDaysAgo: 80,
    typicalHour: 21,
  },
  {
    name: "Meditate",
    description: "10 minutes of breath-focused meditation.",
    category: "Mindfulness",
    frequency: "daily",
    targetDays: 7,
    color: "#8b5cf6",
    icon: "🧘",
    probability: 0.6,
    createdDaysAgo: 70,
    typicalHour: 7,
  },
  {
    name: "Journal",
    description: "Write 3 things I'm grateful for.",
    category: "Mindfulness",
    frequency: "daily",
    targetDays: 5,
    color: "#ec4899",
    icon: "✍️",
    probability: 0.75,
    pattern: "dropoff" as const,
    createdDaysAgo: 60,
    typicalHour: 22,
  },
  {
    name: "Strength training",
    description: "Push/pull/legs split.",
    category: "Fitness",
    frequency: "weekly",
    targetDays: 3,
    color: "#f59e0b",
    icon: "💪",
    probability: 0.55,
    pattern: "weekdays" as const,
    createdDaysAgo: 45,
    typicalHour: 18,
  },
  {
    name: "No phone after 10pm",
    description: "Leave phone outside the bedroom.",
    category: "Health",
    frequency: "daily",
    targetDays: 6,
    color: "#10b981",
    icon: "😴",
    probability: 0.65,
    createdDaysAgo: 30,
    typicalHour: 22,
  },
  {
    name: "Side project — 1hr",
    description: "Ship something small every day.",
    category: "Productivity",
    frequency: "daily",
    targetDays: 6,
    color: "#14b8a6",
    icon: "🎯",
    probability: 0.78,
    createdDaysAgo: 21,
    typicalHour: 20,
  },
];

const todayKey = () => format(new Date(), "yyyy-MM-dd");
const completionAt = (dateKey: string, hour: number, minuteOffset = 0) =>
  addMinutes(addHours(startOfDay(new Date(dateKey)), hour), minuteOffset);

const buildLogs = (habitConfig: (typeof HABITS)[number], totalDays = 90) => {
  const logs: { completedDate: string; completedAt: Date }[] = [];
  const today = new Date();
  const minuteOffset = (habitConfig.name.length * 7) % 60;

  for (let i = 0; i < totalDays; i++) {
    if (i > habitConfig.createdDaysAgo) break;
    const d = subDays(today, i);
    const dow = d.getDay();
    const key = format(d, "yyyy-MM-dd");
    let p = habitConfig.probability;

    if (habitConfig.pattern === "weekdays") {
      if (dow === 0 || dow === 6) p *= 0.35;
    }
    if (habitConfig.pattern === "dropoff") {
      if (i < 14) p *= 0.25;
    }
    if (
      habitConfig.brokeStreakAt &&
      i >= habitConfig.brokeStreakAt - 2 &&
      i <= habitConfig.brokeStreakAt + 2
    ) {
      continue;
    }

    const seed = Math.sin(i * 9301 + habitConfig.name.length * 49297) * 233280;
    const rnd = seed - Math.floor(seed);
    if (rnd < p) {
      logs.push({
        completedDate: key,
        completedAt: completionAt(key, habitConfig.typicalHour, minuteOffset),
      });
    }
  }
  return logs;
};

const run = async () => {
  await mongoose.connect(MONGO_URI);
  console.log(`MongoDB connected`);

  // Schemas
  const userSchema = new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
      },
      password: { type: String, required: true, minlength: 6 },
      avatar: { type: String, default: "" },
      morningMotivation: { type: Boolean, default: false },
    },
    { timestamps: true },
  );
  const bcrypt = await import("bcryptjs");
  userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  });
  userSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    return obj;
  };

  const User = mongoose.model("User", userSchema);
  const Habit = mongoose.model(
    "Habit",
    new mongoose.Schema(
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
          index: true,
        },
        name: { type: String, required: true, trim: true },
        description: { type: String, default: "", trim: true },
        category: {
          type: String,
          enum: [
            "Health",
            "Fitness",
            "Learning",
            "Mindfulness",
            "Productivity",
            "Social",
            "Finance",
            "Creative",
            "Other",
          ],
          default: "Other",
        },
        frequency: {
          type: String,
          enum: ["daily", "weekly"],
          default: "daily",
        },
        targetDays: { type: Number, default: 7, min: 1, max: 7 },
        color: { type: String, default: "#6366f1" },
        icon: { type: String, default: "🎯" },
        isArchived: { type: Boolean, default: false },
        order: { type: Number, default: 0 },
      },
      { timestamps: true },
    ),
  );
  const HabitLog = mongoose.model(
    "HabitLog",
    new mongoose.Schema(
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
          index: true,
        },
        habitId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Habit",
          required: true,
          index: true,
        },
        completedDate: { type: String, required: true },
        notes: { type: String, default: "" },
      },
      { timestamps: true },
    ).index({ userId: 1, habitId: 1, completedDate: 1 }, { unique: true }),
  );
  const AIInsight = mongoose.model(
    "AIInsight",
    new mongoose.Schema(
      {
        userId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
          index: true,
        },
        type: {
          type: String,
          enum: ["weekly", "suggestion", "recovery", "chat", "morning"],
          required: true,
        },
        content: { type: String, required: true },
        meta: { type: Object, default: {} },
        generatedAt: { type: Date, default: Date.now },
      },
      { timestamps: true },
    ),
  );

  let user = await User.findOne({ email: EMAIL });
  if (user) {
    console.log(`Found existing user ${EMAIL} — clearing their data...`);
    await Habit.deleteMany({ userId: user._id });
    await HabitLog.deleteMany({ userId: user._id });
    await AIInsight.deleteMany({ userId: user._id });
    user.set({
      name: NAME,
      avatar: NAME.charAt(0).toUpperCase(),
      morningMotivation: true,
      password: PASSWORD,
    });
    await user.save();
  } else {
    user = await User.create({
      name: NAME,
      email: EMAIL,
      password: PASSWORD,
      avatar: NAME.charAt(0).toUpperCase(),
      morningMotivation: true,
    });
    console.log(`Created user ${EMAIL}`);
  }

  const createdHabits: { habit: any; config: (typeof HABITS)[number] }[] = [];
  for (let i = 0; i < HABITS.length; i++) {
    const h = HABITS[i];
    const createdAt = addHours(
      startOfDay(subDays(new Date(), h.createdDaysAgo)),
      9 + (i % 6),
    );
    const habit = new Habit({
      userId: user._id,
      name: h.name,
      description: h.description,
      category: h.category,
      frequency: h.frequency,
      targetDays: h.targetDays,
      color: h.color,
      icon: h.icon,
      order: i,
    });
    habit.createdAt = createdAt;
    habit.updatedAt = createdAt;
    await habit.save({ timestamps: false } as any);
    createdHabits.push({ habit, config: h });
  }

  let totalLogs = 0;
  for (const { habit, config } of createdHabits) {
    const logs = buildLogs(config);
    if (!logs.length) continue;
    const docs = logs.map((l) => ({
      userId: user._id,
      habitId: habit._id,
      completedDate: l.completedDate,
      createdAt: l.completedAt,
      updatedAt: l.completedAt,
    }));
    await HabitLog.insertMany(docs, {
      ordered: false,
      timestamps: false,
    } as any).catch(() => {});
    totalLogs += docs.length;
  }

  const today = todayKey();
  const todayDoneHabits = createdHabits.slice(0, 4);
  const now = new Date();
  for (const { habit, config } of todayDoneHabits) {
    const typical = completionAt(today, config.typicalHour);
    const ts = typical < now ? typical : now;
    await HabitLog.updateOne(
      { userId: user._id, habitId: habit._id, completedDate: today },
      {
        $setOnInsert: {
          userId: user._id,
          habitId: habit._id,
          completedDate: today,
          createdAt: ts,
          updatedAt: ts,
        },
      },
      { upsert: true, timestamps: false } as any,
    );
  }

  console.log(`\n✅ Seed complete`);
  console.log(`   User:     ${EMAIL}`);
  console.log(`   Password: ${PASSWORD}`);
  console.log(`   Habits:   ${createdHabits.length}`);
  console.log(`   Logs:     ~${totalLogs}`);
  await mongoose.disconnect();
};

run().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
