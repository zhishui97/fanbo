// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：backend/models/knowledgeModel.js —— 知识库文件与片段数据模型（SQLite）

const path = require('path');
const { DatabaseSync } = require('node:sqlite');

// backend 根目录（.env 中的相对路径以此为基准）
const fb_backendRoot = path.join(__dirname, '..');

// 功能：解析 SQLite 数据库文件路径，优先读取 .env 中的 DB_FILE
function fb_resolveDbFile() {
  const fb_file = process.env.DB_FILE || './fb_database.db';
  return path.isAbsolute(fb_file) ? fb_file : path.join(fb_backendRoot, fb_file);
}

// 功能：打开 SQLite 数据库连接，由调用方负责关闭
function fb_openDb() {
  return new DatabaseSync(fb_resolveDbFile());
}

// 功能：创建知识库文件表和片段表
function fb_initKnowledgeTables() {
  const fb_db = fb_openDb();

  try {
    fb_db.exec(`
      CREATE TABLE IF NOT EXISTS fb_knowledge_files (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        original_name TEXT NOT NULL,
        stored_name TEXT NOT NULL,
        file_type TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'processing',
        error_message TEXT NOT NULL DEFAULT '',
        chunk_count INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS fb_knowledge_chunks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        file_id INTEGER NOT NULL,
        chunk_index INTEGER NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS fb_idx_knowledge_files_created
        ON fb_knowledge_files (created_at DESC);

      CREATE INDEX IF NOT EXISTS fb_idx_knowledge_chunks_file
        ON fb_knowledge_chunks (file_id);
    `);
  } finally {
    fb_db.close();
  }
}

// 功能：统计知识库文件数量
function fb_countKnowledgeFiles() {
  const fb_db = fb_openDb();

  try {
    const fb_row = fb_db.prepare('SELECT COUNT(*) AS total FROM fb_knowledge_files').get();
    return fb_row.total;
  } finally {
    fb_db.close();
  }
}

// 功能：统计知识库文件数和片段数
function fb_getKnowledgeStats() {
  const fb_db = fb_openDb();

  try {
    const fb_fileRow = fb_db.prepare('SELECT COUNT(*) AS total FROM fb_knowledge_files').get();
    const fb_chunkRow = fb_db.prepare('SELECT COUNT(*) AS total FROM fb_knowledge_chunks').get();
    return {
      files: fb_fileRow.total,
      chunks: fb_chunkRow.total
    };
  } finally {
    fb_db.close();
  }
}

// 功能：查询全部知识库文件，按上传时间倒序
function fb_listKnowledgeFiles() {
  const fb_db = fb_openDb();

  try {
    return fb_db.prepare(`
      SELECT id, original_name, stored_name, file_type, file_size,
             status, error_message, chunk_count, created_at
      FROM fb_knowledge_files
      ORDER BY created_at DESC, id DESC
    `).all();
  } finally {
    fb_db.close();
  }
}

// 功能：按 id 查询单个知识库文件
function fb_getKnowledgeFile(fb_id) {
  const fb_db = fb_openDb();

  try {
    return fb_db.prepare(`
      SELECT id, original_name, stored_name, file_type, file_size,
             status, error_message, chunk_count, created_at
      FROM fb_knowledge_files
      WHERE id = ?
    `).get(fb_id);
  } finally {
    fb_db.close();
  }
}

// 功能：插入一条知识库文件记录，返回新文件 id
function fb_insertKnowledgeFile(fb_file) {
  const fb_db = fb_openDb();

  try {
    const fb_info = fb_db.prepare(`
      INSERT INTO fb_knowledge_files
        (original_name, stored_name, file_type, file_size, status, error_message, chunk_count, created_at)
      VALUES (?, ?, ?, ?, 'processing', '', 0, ?)
    `).run(
      fb_file.originalName,
      fb_file.storedName,
      fb_file.fileType,
      fb_file.fileSize,
      fb_file.createdAt
    );

    return Number(fb_info.lastInsertRowid);
  } finally {
    fb_db.close();
  }
}

// 功能：更新知识库文件状态、错误信息和片段数量
function fb_updateKnowledgeFile(fb_id, fb_status, fb_chunkCount, fb_errorMessage) {
  const fb_db = fb_openDb();

  try {
    fb_db.prepare(`
      UPDATE fb_knowledge_files
      SET status = ?, chunk_count = ?, error_message = ?
      WHERE id = ?
    `).run(fb_status, fb_chunkCount, fb_errorMessage || '', fb_id);
  } finally {
    fb_db.close();
  }
}

// 功能：批量写入某个文件的全部片段（使用事务保证原子性）
function fb_insertKnowledgeChunks(fb_fileId, fb_chunks) {
  const fb_db = fb_openDb();
  const fb_createdAt = new Date().toISOString();

  try {
    fb_db.exec('BEGIN');

    try {
      const fb_insert = fb_db.prepare(`
        INSERT INTO fb_knowledge_chunks (file_id, chunk_index, content, created_at)
        VALUES (?, ?, ?, ?)
      `);

      for (let fb_i = 0; fb_i < fb_chunks.length; fb_i += 1) {
        fb_insert.run(fb_fileId, fb_i, fb_chunks[fb_i], fb_createdAt);
      }

      fb_db.exec('COMMIT');
    } catch (fb_err) {
      fb_db.exec('ROLLBACK');
      throw fb_err;
    }
  } finally {
    fb_db.close();
  }
}

// 功能：查询某个文件的全部片段，按片段序号排序
function fb_getKnowledgeChunks(fb_fileId) {
  const fb_db = fb_openDb();

  try {
    return fb_db.prepare(`
      SELECT id, file_id, chunk_index, content, created_at
      FROM fb_knowledge_chunks
      WHERE file_id = ?
      ORDER BY chunk_index ASC
    `).all(fb_fileId);
  } finally {
    fb_db.close();
  }
}

// 功能：查询所有已解析文件的片段，并带出文件名，用于 RAG 检索
function fb_getAllKnowledgeChunks() {
  const fb_db = fb_openDb();

  try {
    return fb_db.prepare(`
      SELECT c.id, c.file_id, c.chunk_index, c.content,
             f.original_name, f.file_type
      FROM fb_knowledge_chunks c
      JOIN fb_knowledge_files f ON f.id = c.file_id
      WHERE f.status = 'ready'
      ORDER BY c.file_id ASC, c.chunk_index ASC
    `).all();
  } finally {
    fb_db.close();
  }
}

// 功能：删除知识库文件及其全部片段，返回被删除的文件记录
function fb_deleteKnowledgeFile(fb_id) {
  const fb_db = fb_openDb();

  try {
    const fb_file = fb_db.prepare(`
      SELECT id, original_name, stored_name, file_type, file_size,
             status, error_message, chunk_count, created_at
      FROM fb_knowledge_files
      WHERE id = ?
    `).get(fb_id);

    if (!fb_file) {
      return null;
    }

    fb_db.exec('BEGIN');

    try {
      fb_db.prepare('DELETE FROM fb_knowledge_chunks WHERE file_id = ?').run(fb_id);
      fb_db.prepare('DELETE FROM fb_knowledge_files WHERE id = ?').run(fb_id);
      fb_db.exec('COMMIT');
    } catch (fb_err) {
      fb_db.exec('ROLLBACK');
      throw fb_err;
    }

    return fb_file;
  } finally {
    fb_db.close();
  }
}

module.exports = {
  fb_initKnowledgeTables,
  fb_countKnowledgeFiles,
  fb_getKnowledgeStats,
  fb_listKnowledgeFiles,
  fb_getKnowledgeFile,
  fb_insertKnowledgeFile,
  fb_updateKnowledgeFile,
  fb_insertKnowledgeChunks,
  fb_getKnowledgeChunks,
  fb_getAllKnowledgeChunks,
  fb_deleteKnowledgeFile
};
