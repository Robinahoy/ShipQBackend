const express= require('express')
const router = express.Router()
const passport = require('passport');
const authController = require('../controller/auth.controller')

router.post('/login', authController.loginUser)

router.post('/sign-up', authController.signupUser)

//OAuth login entry point
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }))

//OAuth callback routes
router.get('/google/callback', passport.authenticate('google', { failureRedirect: '/login' }), authController.handleGoogleOauthCallback)

router.post('/forget-password', authController.forgetPassword)

router.post('/reset-password', authController.resetPassword)


module.exports= router;