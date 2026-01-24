import request from 'supertest'
import express from 'express';
import app from '../server';

describe('Settings API Tests', () => {
    
    test('POST /settings', async() => {
        const setting = {name: "Sey", value: 147};
        const response = await request(app).post('/settings').send(setting);
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
    })
    
    test('GET /settings', async () => {
        const response = await request(app).get('/settings');
        expect(response.status).toBe(200);
    });

    test('GET /settings/:id with ID returns 404', async () => {
        const response = await request(app).get('/settings/invalid-id');
        expect(response.status).toBe(404);
    });
    
    afterAll((done) => {
        done();
    });

})