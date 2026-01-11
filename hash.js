const bcrypt = require("bcrypt");

const password = "admin"; // GANTI PASSWORD SESUAI MAU LU
const saltRounds = 10;

bcrypt.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error(err);
    return;
  }
  console.log("Password:", password);
  console.log("Hash:", hash);
});