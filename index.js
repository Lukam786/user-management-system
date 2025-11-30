const { faker } = require('@faker-js/faker');
const mysql = require('mysql2');
const express =require("express");
const app=express();
const path=require("path");
const methodOverride = require("method-override");
const { v4: uuidv4 } = require("uuid");

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname, "public")));


const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'delta_app',
    password:"lookman786@@##",
  });

  
 let getRandomUsers = ()=> {
  return [
     faker.string.uuid(),
     faker.internet.username(),
     faker.internet.email(),
     faker.internet.password(),
  ];
};

//home route
app.get("/",(req,res)=>{
    let q2=`SELECT count(*) FROM user`;
    try{
    connection.query(q2,(err,result)=>{
     if(err) throw err;
     let count=result[0]["count(*)"];
     res.render("home.ejs",{count});
    });  
      }catch(err){
        res.send("something error happening.pleae wait.....");
      }   
});
//show route
app.get("/user",(req,res)=>{
    let q=`SELECT * FROM user`;
    try{
    connection.query(q,(err,users)=>{
     if(err) throw err;
     res.render("showusers.ejs",{users});
     });  
     }catch(err){
      res.send("something error happening.pleae wait.....");
      }   
});

//Edit route
app.get("/user/:id/edit",(req,res)=>{
    let {id}=req.params;
    let q=`SELECT * FROM user WHERE id='${id}'`;
    try{
        connection.query(q,(err,result)=>{
         if(err) throw err;
         let user=result[0];
         res.render("edit.ejs",{user});
         });  
         }catch(err){
          res.send("something error happening.pleae wait.....");
          }   
});

//update route(db)
app.patch("/user/:id",(req,res)=>{
  let {id}=req.params;
  let q=`SELECT * FROM user WHERE id='${id}'`;
  let {password:formPass,username:newUserName}=req.body;
  try{
  connection.query(q,(err,result)=>{
    if(err) throw err;
   let user=result[0];
   console.log(formPass);
   console.log(user.password);
   if(formPass != user.password){
    res.send("wrong password");
   }
   else{
    let q2=`UPDATE user SET username='${newUserName}' WHERE id='${id}'`;
    connection.query(q2,(err,result)=>{
      if(err) throw err;
      res.redirect("/user");
    });
   }
    });  
    }catch(err){
    res.send("something error happening.pleae wait.....");
     }   
});
app.get("/user/new",(req,res)=>{
  res.render("new.ejs");
});
//create new post
app.post("/user", (req, res) => {
  let { username, email, password } = req.body;
  let id = uuidv4();
  //Query to Insert New User
  let q = `INSERT INTO user (id, username, email, password) VALUES ('${id}','${username}','${email}','${password}') `;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      console.log("added new user");
      res.redirect("/user");
    });
  } catch (err) {
    res.send("some error occurred");
  }
});
//delete route
app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];
      res.render("delete.ejs", { user });
    });
  } catch (err) {
    res.send("some error with DB");
  }
});
app.delete("/user/:id/", (req, res) => {
  let { id } = req.params;
  let { password } = req.body;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      let user = result[0];

      if (user.password != password) {
        res.send("WRONG Password entered!");
      } else {
        let q2 = `DELETE FROM user WHERE id='${id}'`; //Query to Delete
        connection.query(q2, (err, result) => {
          if (err) throw err;
          else {
            console.log(result);
            console.log("deleted!");
            res.redirect("/user");
          }
        });
      }
    });
  } catch (err) {
    res.send("some error with DB");
  }
});
//change password
app.get("/user/:id/changepassword", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id='${id}'`;

  connection.query(q, (err, result) => {
    if (err) return res.send("DB error");
    let user = result[0];
    res.render("changePass.ejs", { user });
  });
});

app.patch("/user/:id/password", (req, res) => {
  let { id } = req.params;
  let { oldPass, newPass } = req.body;

  let q = `SELECT * FROM user WHERE id='${id}'`;

  connection.query(q, (err, result) => {
    if (err) return res.send("DB error");
    
    let user = result[0];

    // check old password
    if (user.password !== oldPass) {
      return res.send("Old password incorrect");
    }
    // update new password
    let q2 = `UPDATE user SET password='${newPass}' WHERE id='${id}'`;
    connection.query(q2, (err, result) => {
      if (err) return res.send("Update error");
      res.redirect("/user");
    });
  });
});

app.listen("3000",(req,res)=>{
    console.log("app is listening on port:3000");
});

//   try{
//     connection.query(q,[data],(err,result)=>{
//         if(err) throw err;
//         console.log(result);
//         console.log(result.length);
//         console.log(result[0]);
//         console.log(result[1]);
//       });  
//   }catch(err){
//     console.log(err);
//   }

//   connection.end();


// console.log(getRandomUsers());
// let q="INSERT INTO user(id,username,email,password) VALUES ?";
  
// let data=[];

//   for(let i=1; i<=100; i++){
//      data.push(getRandomUsers());
//   }
