const albumService = require('../services/albumService');

describe('Album Service', () => {
  
  describe('getAllAlbums', () => {
    it('should return all albums with pagination info', () => {
      const result = albumService.getAllAlbums();
      
      expect(result.albums).toBeDefined();
      expect(Array.isArray(result.albums)).toBe(true);
      expect(result.pagination).toBeDefined();
      expect(result.pagination.totalItems).toBeDefined();
      expect(result.pagination.currentPage).toBeDefined();
      expect(result.pagination.itemsPerPage).toBeDefined();
    });

    it('should filter albums by artist', () => {
      const result = albumService.getAllAlbums({ artist: 'Beatles' });
      
      result.albums.forEach(album => {
        expect(album.artist.toLowerCase()).toContain('beatles');
      });
    });

    it('should filter albums by genre', () => {
      const result = albumService.getAllAlbums({ genre: 'Rock' });
      
      result.albums.forEach(album => {
        expect(album.genre.toLowerCase()).toContain('rock');
      });
    });

    it('should filter albums by year', () => {
      const result = albumService.getAllAlbums({ year: 1969 });
      
      result.albums.forEach(album => {
        expect(album.year).toBe(1969);
      });
    });

    it('should respect pagination limits', () => {
      const result = albumService.getAllAlbums({}, { page: 1, limit: 2 });
      
      expect(result.albums.length).toBeLessThanOrEqual(2);
      expect(result.pagination.currentPage).toBe(1);
      expect(result.pagination.itemsPerPage).toBe(2);
    });
  });

  describe('getAlbumById', () => {
    it('should return an album by ID', () => {
      const album = albumService.getAlbumById('1');
      
      expect(album).toBeDefined();
      expect(album.id).toBe('1');
      expect(album.title).toBeDefined();
      expect(album.artist).toBeDefined();
    });

    it('should return undefined for non-existent album', () => {
      const album = albumService.getAlbumById('999');
      
      expect(album).toBeUndefined();
    });
  });

  describe('createAlbum', () => {
    const validAlbum = {
      title: 'Test Album',
      artist: 'Test Artist',
      genre: 'Test Genre',
      year: 2024
    };

    it('should create a new album', () => {
      const newAlbum = albumService.createAlbum(validAlbum);
      
      expect(newAlbum).toBeDefined();
      expect(newAlbum.id).toBeDefined();
      expect(newAlbum.title).toBe(validAlbum.title);
      expect(newAlbum.artist).toBe(validAlbum.artist);
      expect(newAlbum.createdAt).toBeDefined();
      expect(newAlbum.updatedAt).toBeDefined();
    });

    it('should throw error for duplicate album', () => {
      const duplicateAlbum = {
        title: 'Abbey Road',
        artist: 'The Beatles',
        genre: 'Rock',
        year: 1969
      };

      expect(() => {
        albumService.createAlbum(duplicateAlbum);
      }).toThrow('already exists');
    });
  });

  describe('updateAlbum', () => {
    it('should update an existing album', () => {
      const updateData = {
        title: 'Updated Title',
        genre: 'Updated Genre'
      };
      
      const updatedAlbum = albumService.updateAlbum('1', updateData);
      
      expect(updatedAlbum).toBeDefined();
      expect(updatedAlbum.title).toBe(updateData.title);
      expect(updatedAlbum.genre).toBe(updateData.genre);
      expect(updatedAlbum.updatedAt).toBeDefined();
    });

    it('should return null for non-existent album', () => {
      const result = albumService.updateAlbum('999', { title: 'Updated' });
      
      expect(result).toBeNull();
    });
  });

  describe('deleteAlbum', () => {
    it('should return false for non-existent album', () => {
      const result = albumService.deleteAlbum('999');
      
      expect(result).toBe(false);
    });
  });

  describe('searchAlbums', () => {
    it('should search albums by title', () => {
      const results = albumService.searchAlbums('Abbey');
      
      expect(Array.isArray(results)).toBe(true);
      results.forEach(album => {
        expect(
          album.title.toLowerCase().includes('abbey') ||
          album.artist.toLowerCase().includes('abbey')
        ).toBe(true);
      });
    });

    it('should search albums by artist', () => {
      const results = albumService.searchAlbums('Beatles');
      
      expect(Array.isArray(results)).toBe(true);
      results.forEach(album => {
        expect(
          album.title.toLowerCase().includes('beatles') ||
          album.artist.toLowerCase().includes('beatles')
        ).toBe(true);
      });
    });

    it('should return empty array for no matches', () => {
      const results = albumService.searchAlbums('NonExistentQuery');
      
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBe(0);
    });
  });
});