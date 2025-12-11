import { Response } from "express";

export function handleError(
    res: Response,
    message: string,
    statusCode: number = 500,
    error?: unknown
) {
    res.status(statusCode).json({
        success: false,
        message,
        error
    });
}