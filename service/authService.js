const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
require("dotenv").config();

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: `${process.env.BASE_URL}/api/auth/google/callback`, // match your route
    },
    function (accessToken, refreshToken, profile, done) {
      try {
        const user = {
          email: profile.emails?.[0]?.value || '',
          name: profile.displayName || '',
        };
        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

// Store user in session (you can optimize this to store only user ID)
passport.serializeUser((user, done) => {
  done(null, user);
});




passport.deserializeUser((user, done) => {
  done(null, user);
});
