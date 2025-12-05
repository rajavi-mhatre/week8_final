// Initializing express
const express = require('express')
const app = express()

// Enabling CORS
app.use((req,res,next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET,HEAD,OPTIONS,POST,PUT,DELETE");
    res.setHeader("Access-Control-Allow-Headers", "Access-Control-Allow-Headers, Origin,Accept, X-Requested-With, Content-Type, Access-Control-Request-Method, Access-Control-Request-Headers");
    
    // The following block of code helped fix CORS error for preflight requests.
    if (req.method==='OPTIONS'){
        return res.sendStatus(200);
    } 
    next();
})

app.use(express.json())

// Connecting to MongoDB
const MongoClient = require('mongodb').MongoClient;
let db;
MongoClient.connect('mongodb+srv://rajavi:Zehfu468@cluster0.q2w1i.mongodb.net')
.then(client => {
    db = client.db('AfterSchoolApp');
})
.catch(err=>{
    console.error("Failed to connect to database: ", err);
})

// Serving static files
const path = require("path");
const fs = require("fs");
app.use(function(req,res,next){
    const filePath = path.join(__dirname, req.url);
    fs.stat(filePath, function(err, fileInfo){
        if(err){
            next();
            return;
        }
        if (fileInfo.isFile()) res.sendFile(filePath);
        else next();
    });
    
});

// Default route
app.get('/', (req, res) => {
    res.send('Select a collection, e.g., /collection/messages')
})

// Collection for requests
app.param('collectionName', (req, res, next, collectionName) => {
    req.collection = db.collection(collectionName);
    return next();
});

// app.get('/collection/:collectionName', (req, res, next) => {
//     req.collection.find({}).toArray((e, results) => {
//         if (e) return next(e)
//         res.send(results)
//     })
// })

// Backend search functionality
app.get('/collection/:collectionName', (req, res, next) => {
    const search = req.query.q || "";
    const query= {
        $or: [
            { title: { $regex: search, $options: "i" } },
            { Location: { $regex: search, $options: "i" } },
            { price: { $regex: search, $options: "i" } },
            { availableInventory: { $regex: search, $options: "i" } }
        ]
    };
    req.collection.find(query).toArray((err, results)=>{
        if (err)
            return next(err);
        res.send(results);
    });

});

// POST- inserting new documents.
app.post('/collection/:collectionName', (req, res, next) => {
    req.collection.insert(req.body, (e, results) => {
        if (e) return next(e)
        res.send(results.ops)
    })
})

// Getting document by ID
const ObjectID = require('mongodb').ObjectID;
    app.get('/collection/:collectionName/:id', (req, res, next) => {
    req.collection.findOne({ _id: new ObjectID(req.params.id) }, (e, result) => {
    if (e) return next(e)
    res.send(result)
    })
    })


// PUT- updating an already existing document.
app.put('/collection/:collectionName/:id', (req, res, next) => {
    req.collection.update(
        {_id: new ObjectID(req.params.id)},
        {$set: req.body},
        {safe: true, multi: false},
        (e, result) => {
            if (e) return next(e)
            res.send((result.result.n === 1) ? {msg: 'success'} : {msg: 'error'})
        }
    )
})

// DELETE- deleting an existing document.
app.delete('/collection/:collectionName/:id', (req, res, next) => {
    req.collection.deleteOne(
        { _id: ObjectID(req.params.id) }, (e, result) => {
            if (e) return next(e)
            res.send((result.result.n === 1) ? {msg: 'success'} : {msg: 'error'})
        }
    )
})


// logger middleware
app.use(function(req, res, next){
    console.log("Request IP: " + req.url);
    console.log("Request date: " + new Date());
    next();
});

//404 error
app.use(function(req,res){
    res.status(404);
    res.send("File not found!");
});

// Starting server.
const port = process.env.PORT ||3000
    app.listen(port)