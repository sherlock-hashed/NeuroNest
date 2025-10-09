import { boolean, integer, json, pgTable, serial, text, varchar , timestamp } from "drizzle-orm/pg-core";

export const USER_TABLE = pgTable("users", {
  id: serial().primaryKey(),
  name: varchar().notNull(),
  email: varchar().notNull(),
  isMember:boolean().default(false),
  customerId:varchar()
});

export const STUDY_MATERIAL_TABLE = pgTable('studyMaterial',{
  id:serial().primaryKey(),
  courseId:varchar().notNull(),
  courseType:varchar().notNull(),
  topic:varchar().notNull(),
  difficultyLevel:varchar().default('Easy'),
  courseLayout:json(),
  createdBy:varchar().notNull(),
  status:varchar().default('Generating')
});

export const CHAPTER_NOTES_TABLE=pgTable('chapterNotes',{
  id:serial().primaryKey(),
  courseId:varchar().notNull(),
  chapterId:integer().notNull(),
  notes:text()
});

export const STUDY_TYPE_CONTENT_TABLE=pgTable('studyTypeContent',{
  id:serial().primaryKey(),
  courseId:varchar().notNull(),
  content:json(),
  type:varchar().notNull(),
  status:varchar().default('Generating')
})

export const QUIZ_RESULT_TABLE = pgTable("quiz_results", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  studyMaterialId: integer("study_material_id").notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  feedback: text("feedback"), // New column to store AI feedback
  createdAt: timestamp("created_at").defaultNow(),
});