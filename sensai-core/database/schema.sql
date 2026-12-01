-- sensAI Database Schema
-- Compatible with MySQL 8.0+

CREATE DATABASE IF NOT EXISTS sensai_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sensai_db;

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    passwordHash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'learner',
    createdAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updatedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)
) ENGINE=InnoDB;

-- Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    priority VARCHAR(50) NOT NULL DEFAULT 'medium',
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    dueDate DATE NULL,
    createdAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT FK_tasks_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Schedules Table
CREATE TABLE IF NOT EXISTS schedules (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    activityType VARCHAR(50) NOT NULL,
    startTime TIME NOT NULL,
    endTime TIME NOT NULL,
    recurrence VARCHAR(50) NOT NULL DEFAULT 'daily',
    isActive BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT FK_schedules_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Commitments Table
CREATE TABLE IF NOT EXISTS commitments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    scheduleId INT NULL,
    taskId INT NULL,
    committedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    status VARCHAR(50) NOT NULL DEFAULT 'active'
) ENGINE=InnoDB;

-- Assessments Table
CREATE TABLE IF NOT EXISTS assessments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    topic VARCHAR(150) NOT NULL,
    questionsJson TEXT NOT NULL,
    answersJson TEXT NULL,
    score FLOAT NULL,
    completedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    wasIndependent BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT FK_assessments_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Focus Sessions Table
CREATE TABLE IF NOT EXISTS focus_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    startedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    endedAt DATETIME(6) NULL,
    plannedActivity VARCHAR(150) NOT NULL,
    actualAppsJson TEXT NULL,
    distractionCount INT NOT NULL DEFAULT 0,
    CONSTRAINT FK_focus_sessions_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Interventions Table
CREATE TABLE IF NOT EXISTS interventions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    focusSessionId INT NOT NULL,
    type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    deliveredAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    userResponse VARCHAR(100) NULL,
    wasEffective BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT FK_interventions_session FOREIGN KEY (focusSessionId) REFERENCES focus_sessions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Conversations Table
CREATE TABLE IF NOT EXISTS conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    topic VARCHAR(150) NOT NULL,
    startedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    endedAt DATETIME(6) NULL,
    hintCount INT NOT NULL DEFAULT 0,
    directAnswerCount INT NOT NULL DEFAULT 0,
    CONSTRAINT FK_conversations_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Messages Table
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversationId INT NOT NULL,
    role VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    createdAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT FK_messages_conversation FOREIGN KEY (conversationId) REFERENCES conversations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Learning Progress Table
CREATE TABLE IF NOT EXISTS learning_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    topic VARCHAR(150) NOT NULL,
    masteryLevel INT NOT NULL DEFAULT 1,
    lastAssessed DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    hintsUsed INT NOT NULL DEFAULT 0,
    independentSuccessCount INT NOT NULL DEFAULT 0,
    CONSTRAINT FK_learning_progress_user FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
