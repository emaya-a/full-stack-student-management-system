
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// 1. Register Student
router.post("/register", (req, res) => {
    const { name, email, course, phone } = req.body;

    if (!name || !email || !course || !phone) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const sql = `
        INSERT INTO students (name, email, course, phone)
        VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, course, phone], (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }

            return res.status(500).json({
                message: "Database error"
            });
        }

        res.status(201).json({
            message: "Student registered successfully!",
            studentId: result.insertId
        });
    });
});

// 2. Search Students
router.get("/search", (req, res) => {
    const search = req.query.q;

    if (!search) {
        return res.status(400).json({
            message: "Search query is required"
        });
    }

    const sql = `
        SELECT * FROM students
        WHERE name LIKE ?
        OR email LIKE ?
        OR course LIKE ?
    `;

    const keyword = `%${search}%`;

    db.query(sql, [keyword, keyword, keyword], (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        res.status(200).json(results);
    });
});

// 3. Get All Students
router.get("/", (req, res) => {
    db.query("SELECT * FROM students", (err, results) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        res.status(200).json(results);
    });
});

// 4. Update Student
router.put("/:id", (req, res) => {
    const { name, email, course, phone } = req.body;
    const { id } = req.params;

    if (!name || !email || !course || !phone) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const sql = `
        UPDATE students
        SET name = ?, email = ?, course = ?, phone = ?
        WHERE id = ?
    `;

    db.query(sql, [name, email, course, phone, id], (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "Email already exists"
                });
            }

            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student updated successfully!"
        });
    });
});

// 5. Delete Student
router.delete("/:id", (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM students WHERE id = ?", [id], (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Database error"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully!"
        });
    });
});

module.exports = router;
