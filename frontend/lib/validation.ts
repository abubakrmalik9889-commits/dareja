export interface ValidationError {
    field: string;
    message: string;
}

export function validateUrl(url: string): ValidationError | null {
    if (!url.trim()) {
        return { field: 'url', message: 'URL is required' };
    }
    try {
        const u = new URL(url);
        if (!['http', 'https'].includes(u.protocol.replace(':', ''))) {
            return { field: 'url', message: 'Must be HTTP or HTTPS' };
        }
        if (!url.startsWith('https://') && process.env.NODE_ENV === 'production') {
            return { field: 'url', message: 'Must be HTTPS in production' };
        }
    } catch {
        return { field: 'url', message: 'Invalid URL format' };
    }
    return null;
}

export function validateEmail(email: string): ValidationError | null {
    if (!email.trim()) {
        return { field: 'email', message: 'Email is required' };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { field: 'email', message: 'Invalid email format' };
    }
    return null;
}

export function validatePassword(password: string): ValidationError | null {
    if (!password) {
        return { field: 'password', message: 'Password is required' };
    }
    if (password.length < 8) {
        return { field: 'password', message: 'Password must be at least 8 characters' };
    }
    return null;
}

export function validateText(text: string, fieldName: string, minLength = 1): ValidationError | null {
    if (!text.trim()) {
        return { field: fieldName, message: `${fieldName} is required` };
    }
    if (text.length < minLength) {
        return { field: fieldName, message: `${fieldName} must be at least ${minLength} characters` };
    }
    return null;
}
