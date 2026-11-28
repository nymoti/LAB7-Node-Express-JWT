import { body } from 'express-validator';

export const registerRules = [
  body('username').isString().trim().isLength({ min: 3 }).withMessage("Le nom d'utilisateur doit contenir au moins 3 caractères"),
  body('email').isEmail().withMessage("L'email n'est pas valide").normalizeEmail(),
  body('password').isString().isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères'),
];

export const loginRules = [
  body('username').isString().trim().notEmpty().withMessage("Le nom d'utilisateur est obligatoire"),
  body('password').isString().notEmpty().withMessage('Le mot de passe est obligatoire'),
];
