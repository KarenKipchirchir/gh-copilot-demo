const request = require('supertest');
const app = require('../app');

describe('Album API', () => {
  
  describe('GET /', () => {
    it('should return welcome message', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);
      
      expect(response.body.message).toBe('Welcome to Album API');
      expect(response.body.version).toBe('1.0.0');
      expect(response.body.endpoints).toBeDefined();
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);
      
      expect(response.body.status).toBe('OK');
      expect(response.body.service).toBe('album-api');
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('GET /api/albums', () => {
    it('should return list of albums', async () => {
      const response = await request(app)
        .get('/api/albums')
        .expect(200);
      
      expect(Array.isArray(response.body.albums)).toBe(true);
      expect(response.body.pagination).toBeDefined();
      expect(response.body.pagination.totalItems).toBeDefined();
      expect(response.body.pagination.currentPage).toBeDefined();
      expect(response.body.pagination.itemsPerPage).toBeDefined();
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/albums?page=1&limit=2')
        .expect(200);
      
      expect(response.body.albums.length).toBeLessThanOrEqual(2);
      expect(response.body.pagination.currentPage).toBe(1);
      expect(response.body.pagination.itemsPerPage).toBe(2);
    });

    it('should support artist filtering', async () => {
      const response = await request(app)
        .get('/api/albums?artist=Beatles')
        .expect(200);
      
      response.body.albums.forEach(album => {
        expect(album.artist.toLowerCase()).toContain('beatles');
      });
    });
  });

  describe('GET /api/albums/:id', () => {
    it('should return a specific album', async () => {
      const response = await request(app)
        .get('/api/albums/1')
        .expect(200);
      
      expect(response.body.id).toBe('1');
      expect(response.body.title).toBeDefined();
      expect(response.body.artist).toBeDefined();
    });

    it('should return 404 for non-existent album', async () => {
      const response = await request(app)
        .get('/api/albums/999')
        .expect(404);
      
      expect(response.body.error).toBe('Album not found');
    });
  });

  describe('POST /api/albums', () => {
    const validAlbum = {
      title: 'Test Album',
      artist: 'Test Artist',
      genre: 'Test Genre',
      year: 2024
    };

    it('should create a new album', async () => {
      const response = await request(app)
        .post('/api/albums')
        .send(validAlbum)
        .expect(201);
      
      expect(response.body.message).toBe('Album created successfully');
      expect(response.body.album.title).toBe(validAlbum.title);
      expect(response.body.album.id).toBeDefined();
    });

    it('should return 400 for invalid album data', async () => {
      const response = await request(app)
        .post('/api/albums')
        .send({ title: 'Missing Required Fields' })
        .expect(400);
      
      expect(response.body.error).toBe('Validation Error');
      expect(response.body.details).toBeDefined();
    });
  });

  describe('404 Handler', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/api/unknown')
        .expect(404);
      
      expect(response.body.error.status).toBe(404);
      expect(response.body.error.message).toContain('Route not found');
    });
  });
});