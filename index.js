const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion } = require('mongodb');
require('dotenv').config();



const app = express();
const port = process.env.PORT || 3003



app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const uri = `mongodb+srv://${process.env.MONGODB_USER}:${process.env.MONGODB_PASS}@carreant.ezptqaq.mongodb.net/?retryWrites=true&w=majority&appName=carReant`;


const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // await client.connect();

        // mongoDB Collection
        const carCollection = client.db('carRentalDB').collection('cars');


        // get request
        app.get('/cars', async (req, res) => {
            const cars = carCollection.find();
            const result = await cars.toArray();
            console.log(result);
            res.send(result)
        })

        // post request
        app.post('/add-car', async (req, res) => {
            const newAdd = req.body;
            const result = await carCollection.insertOne(newAdd);
            res.send(result)
        })


        // await client.db("admin").command({ ping: 1 });
        console.log("Connected With MongoDB");
    } finally {
        // await client.close();
    }
}
run().catch(console.dir);




app.get('/', async (req, res) => {
    res.json({
        message: "Api Working",
    })
});

app.listen(port, () => {
    console.log(`server running at http://localhost:${port}`);
})












