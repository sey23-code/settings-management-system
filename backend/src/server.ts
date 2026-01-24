import express, { Request, Response } from 'express'
import crypto from 'crypto';
import { pool } from './database';
import cors from "cors";

/* Creates app */
const app = express();
const port = 9000;

app.use(express.json());
app.use(cors());

//Creates a settings object
app.post('/settings', async(req: Request, res: Response) => {
    const settingId = crypto.randomUUID();
    const settingData = req.body;
    /* Ensures no fields are empty */
    if (!settingId || !settingData) {
        return res.status(400).json({error: 'Error; Missing field'})
    }
    try {
        const query = `
        INSERT INTO settings (id, json_data)
        VALUES ($1, $2)
        RETURNING *`;
        const result = await pool.query(query, [settingId, settingData])
        res.status(201).json(result.rows[0])
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to create setting."})
    }
});

//Returns a list of all settings objects
app.get('/settings', async(req: Request, res: Response) => {
    //Default of 10 objects shown per page
    const limit = parseInt(req.query.limit as string) || 10
    const offset = parseInt(req.query.offset as string) || 0
   try {
       const query = `
       SELECT *
       FROM settings
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2;`;
       const result = await pool.query(query, [limit + 1, offset])
       const hasMore = result.rows.length > limit
       const items = result.rows.slice(0, limit)
       res.status(200).json({ settings: items, hasMore })
   } catch (err) {
       console.error(err);
       res.status(500).json({ error: "Failed to retrieve settings objects." })
   }
});

//Returns specific object matching unique id
app.get(`/settings/:id`, async(req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const query = `
        SELECT *
        FROM settings
        WHERE id=$1`;
        const result = await pool.query(query, [id])
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Object is not found." })
        }
        res.status(200).json(result.rows[0])
    } catch (err: any) {
        console.error(err);
        //PostgreSQL UUID handling error
        if (err.code === '22P02') {
            return res.status(404).json({ error: "Object is not found." })
        }
        res.status(500).json({ error: "Couldn't retrive setting object." })
    }
});

//Updates specific object with new data
app.put(`/settings/:id`, async(req: Request, res: Response) => {
    const { id } = req.params;
    const updatedData = req.body;
    try {
        const query = `
        UPDATE settings
        SET json_data = $1
        WHERE id=$2
        RETURNING *`;
        const result = await pool.query(query, [updatedData, id])
        if (result.rows.length === 0) {
            res.status(404).json({ error: "Object not found." })
        }
        else {
            res.status(200).json(result.rows[0])
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to update setting object." })
    }
});

//Deletes an object
app.delete(`/settings/:id`, async(req: Request, res: Response) => {
    const { id } = req.params;
    try {
        const query = `
        DELETE FROM settings
        WHERE id=$1`;
        const result = await pool.query(query, [id])
        res.status(204).send()
    } catch (err) {
        console.error(err)
        res.status(204).send()
    }
});

const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`)
});

// Keep the process alive
process.on('SIGINT', () => {
    console.log('Shutting down');
    server.close(() => {
        process.exit(0);
    });
});
setInterval(() => {}, 1000);
export default app;