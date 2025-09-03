const { validateAlbum, validateAlbumUpdate, REQUIRED_FIELDS, OPTIONAL_FIELDS, ALLOWED_FIELDS } = require('../middleware/validation');

describe('Validation Middleware', () => {
  
  describe('validateAlbum', () => {
    let req, res, next;

    beforeEach(() => {
      req = { body: {} };
      res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      next = jest.fn();
    });

    it('should pass validation for valid album data', () => {
      req.body = {
        title: 'Test Album',
        artist: 'Test Artist',
        genre: 'Rock',
        year: 2024
      };

      validateAlbum(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject empty request body', () => {
      req.body = {};

      validateAlbum(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        message: 'Request body is required'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject missing required fields', () => {
      req.body = {
        title: 'Test Album'
        // missing artist, genre, year
      };

      validateAlbum(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Validation Error',
          details: expect.arrayContaining([
            'artist is required',
            'genre is required',
            'year is required'
          ])
        })
      );
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject invalid year', () => {
      req.body = {
        title: 'Test Album',
        artist: 'Test Artist',
        genre: 'Rock',
        year: 1800 // too old
      };

      validateAlbum(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Validation Error',
          details: expect.arrayContaining([
            'year must be a valid number between 1900 and current year'
          ])
        })
      );
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject invalid data types', () => {
      req.body = {
        title: 123, // should be string
        artist: 'Test Artist',
        genre: 'Rock',
        year: 2024,
        duration: -10 // should be positive
      };

      validateAlbum(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Validation Error',
          details: expect.arrayContaining([
            'title must be a string',
            'duration must be a positive number (in seconds)'
          ])
        })
      );
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject unknown fields', () => {
      req.body = {
        title: 'Test Album',
        artist: 'Test Artist',
        genre: 'Rock',
        year: 2024,
        unknownField: 'value'
      };

      validateAlbum(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Validation Error',
          details: expect.arrayContaining([
            'Unknown fields: unknownField'
          ])
        })
      );
      expect(next).not.toHaveBeenCalled();
    });

    it('should sanitize string data', () => {
      req.body = {
        title: '  Test Album  ',
        artist: '  Test Artist  ',
        genre: '  Rock  ',
        year: 2024
      };

      validateAlbum(req, res, next);

      expect(req.body.title).toBe('Test Album');
      expect(req.body.artist).toBe('Test Artist');
      expect(req.body.genre).toBe('Rock');
      expect(next).toHaveBeenCalled();
    });

    it('should accept optional fields', () => {
      req.body = {
        title: 'Test Album',
        artist: 'Test Artist',
        genre: 'Rock',
        year: 2024,
        tracks: ['Track 1', 'Track 2'],
        duration: 1800,
        label: 'Test Label'
      };

      validateAlbum(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });

  describe('validateAlbumUpdate', () => {
    let req, res, next;

    beforeEach(() => {
      req = { body: {} };
      res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn()
      };
      next = jest.fn();
    });

    it('should pass validation for partial update', () => {
      req.body = {
        title: 'Updated Title'
      };

      validateAlbumUpdate(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });

    it('should reject empty update', () => {
      req.body = {};

      validateAlbumUpdate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: 'Validation Error',
        message: 'Request body with at least one field to update is required'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should reject system field updates', () => {
      req.body = {
        id: 'new-id',
        createdAt: new Date(),
        title: 'Updated Title'
      };

      validateAlbumUpdate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Validation Error',
          details: expect.arrayContaining([
            'id field cannot be updated',
            'createdAt field cannot be updated'
          ])
        })
      );
      expect(next).not.toHaveBeenCalled();
    });

    it('should validate field types if provided', () => {
      req.body = {
        title: '',
        year: 'invalid',
        tracks: 'not-array'
      };

      validateAlbumUpdate(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          error: 'Validation Error',
          details: expect.arrayContaining([
            'title must be a non-empty string',
            'year must be a valid number between 1900 and current year',
            'tracks must be a non-empty array'
          ])
        })
      );
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('Field Constants', () => {
    it('should have correct required fields', () => {
      expect(REQUIRED_FIELDS).toEqual(['title', 'artist', 'genre', 'year']);
    });

    it('should have correct optional fields', () => {
      expect(OPTIONAL_FIELDS).toEqual(['tracks', 'duration', 'label']);
    });

    it('should have all allowed fields', () => {
      expect(ALLOWED_FIELDS).toEqual([...REQUIRED_FIELDS, ...OPTIONAL_FIELDS]);
    });
  });
});