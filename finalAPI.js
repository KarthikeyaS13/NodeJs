const express = require("express");
const dotenv = require("dotenv");
dotenv.config();
//const { status } = require("express/lib/response");
const app = express();

const mongoose = require("mongoose");
const { PORT, DB_PASSWORD, DB_USER } = process.env;
const dbURL = `mongodb+srv://${DB_USER}:${DB_PASSWORD}@cluster0.rnevqax.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

app.use(express.json());

//checklist if we are sending empty data or not to post
app.use(function (req, res, next) {
  if (req.method == "POST") {
    const userDetails = req.body;
    const isEmpty = Object.keys(userDetails).length == 0;
    if (isEmpty) {
      res.status(404).json({
        status: "failure",
        message: "User Details are empty",
      });
    } else {
      next();
    }
  } else {
    next();
  }
});

//get all users
app.get("/api/user", getAllUsers);

//to create a user
app.post("/api/user", createUserHandler);

//to get by user id
app.get("/api/user/:userId/", getUserById);

async function createUserHandler(req, res) {
  try {
    const userDetails = req.body;
    //adding user to the DB
    const user = await UserModel.create(userDetails);
    res.status(200).json({
      status: "success",
      message: "added the user",
      user,
    });
  } catch (err) {
    res.status(500).json({
      status: "failure",
      message: err.message,
    });
  }
}

async function getUserById(req, res) {
  try {
    const userId = req.params.userId;
    const userDetails = await UserModel.findById(userId);
    if (!userDetails) {
      throw new Error(`user with ${userId} not found`);
    } else {
      res.status(200).json({
        status: "success",
        message: userDetails,
      });
    }
  } catch (err) {
    res.status(404).json({
      status: "failure",
      message: err.message,
    });
  }
}

async function getAllUsers(req, res) {
  try {
    const userDataStore = await UserModel.find();
    if (userDataStore.length == 0) {
      throw new Error("No user found");
    }
    res.status(200).json({
      status: "success",
      message: userDataStore,
    });
  } catch (err) {
    res.status(404).json({
      status: "failure",
      message: err.message,
    });
  }
}

app.use(function (req, res) {
  res.status(404).json({
    status: "failure",
    message: "404 page not found",
  });
});

app.listen(PORT, () => {
  console.log(`Server running at ${PORT}`);
});

mongoose
  .connect(dbURL)
  .then(function () {
    console.log("MongoDB Connected");
  })
  .catch((err) => console.log(err));

//userschema is a rules that usually a website has like name,password,etc..
const userSchemaRules = {
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 8,
  },
  confirmPassword: {
    type: String,
    required: true,
    minlength: 8,
    validate: function () {
      return this.password == this.confirmPassword;
    },
  },
  createAt: {
    type: Date,
    default: Date.now(),
  },
};

const userSchema = new mongoose.Schema(userSchemaRules);

const UserModel = mongoose.model("User", userSchema);
