import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from './authService';
import api from './api';

// Mock the api module
vi.mock('./api', () => ({
    default: {
        post: vi.fn(),
        get: vi.fn(),
    },
}));

describe('authService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('login sends correct data and stores token', async () => {
        const mockResponse = {
            data: {
                message: 'Success',
                token: 'fake-token',
                user: { id: 1, nom: 'Test', email: 'test@test.com', role: 'admin' }
            }
        };
        (api.post as any).mockResolvedValue(mockResponse);

        const credentials = { email: 'test@test.com', password: 'password' };
        const result = await authService.login(credentials);

        expect(api.post).toHaveBeenCalledWith('/auth/login', {
            email: credentials.email,
            mot_de_passe: credentials.password,
        });
        expect(result).toEqual(mockResponse.data);
        expect(localStorage.getItem('token')).toBe('fake-token');
    });

    it('register sends correct data', async () => {
        const mockResponse = {
            data: {
                id: 1,
                nom: 'Test',
                email: 'test@test.com',
                role: 'client'
            }
        };
        (api.post as any).mockResolvedValue(mockResponse);

        const registerData = { nom: 'Test', email: 'test@test.com', password: 'password' };
        const result = await authService.register(registerData);

        expect(api.post).toHaveBeenCalledWith('/auth/register', {
            email: registerData.email,
            nom: registerData.nom,
            mot_de_passe: registerData.password,
            role: 'client',
        });
        expect(result).toEqual(mockResponse.data);
    });
});
