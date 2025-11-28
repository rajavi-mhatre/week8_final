const express = require('express')
const app = express()
app.use(express.json())
// app.set('port', 3000)
const MongoClient = require('mongodb').MongoClient;
let db;


MongoClient.connect('mongodb+srv://rajavi:Zehfu468@cluster0.q2w1i.mongodb.net')
.then(client => {
    db = client.db('AfterSchoolApp');
})

if (req.method === 'OPTIONS') {
    res.sendStatus(200);
} else {
    next();
}

app.use((req,res,next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET,HEAD,OPTIONS,POST,PUT,DELETE");
    res.setHeader("Access-Control-Allow-Headers", "Access-Control-Allow-Headers, Origin,Accept, X-Requested-With, Content-Type, Access-Control-Request-Method, Access-Control-Request-Headers");
    next();
})




//static file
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

app.get('/', (req, res) => {
    res.send('Select a collection, e.g., /collection/messages')
})

app.param('collectionName', (req, res, next, collectionName) => {
    req.collection = db.collection(collectionName);
    return next();
});

app.get('/collection/:collectionName', (req, res, next) => {
    req.collection.find({}).toArray((e, results) => {
        if (e) return next(e)
        res.send(results)
    })
})

app.post('/collection/:collectionName', (req, res, next) => {
    req.collection.insert(req.body, (e, results) => {
        if (e) return next(e)
        res.send(results.ops)
    })
})

const ObjectID = require('mongodb').ObjectID;
    app.get('/collection/:collectionName/:id', (req, res, next) => {
    req.collection.findOne({ _id: new ObjectID(req.params.id) }, (e, result) => {
    if (e) return next(e)
    res.send(result)
    })
    })

// app.get('/collection/:collectionName/:id', (req, res, next) => {
//     req.collection.findOne({ _id: new ObjectID(req.params.id) }, (e, result) => {
//         if (e) return next(e)
//         res.send(result)
//     })
// })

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

app.delete('/collection/:collectionName/:id', (req, res, next) => {
    req.collection.deleteOne(
        { _id: ObjectID(req.params.id) }, (e, result) => {
            if (e) return next(e)
            res.send((result.result.n === 1) ? {msg: 'success'} : {msg: 'error'})
        }
    )
})

// const port = process.env.PORT ||3000
// app.listen(port)


//logger
app.use(function(req, res, next){
    console.log("Request IP: " + req.url);
    console.log("Request date: " + new Date());
    next();
});

app.use(function(req,res){
    res.status(404);
    res.send("File not found!");
});

const port = process.env.PORT ||3000
    app.listen(port)