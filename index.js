const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();



const app = express();
const port = process.env.PORT || 3003;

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
        const carCollection = client.db('car_reant').collection('cars');
        const bookCollection = client.db('car_reant').collection('booking')

        // Car Post 
        app.post('/car-post', async (req, res) => {
            const newCar = req.body;
            const result = await carCollection.insertOne(newCar);
            res.send(result)
        })

        // get request
        app.get('/cars', async (req, res) => {
            const email = req.query.email;

            const query = {};
            if (email) {
                query.email = email;
            }
            const cursor = carCollection.find(query);
            const result = await cursor.toArray();
            res.send(result)
        })

        // Car Deatils
        app.get('/cars/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const result = await carCollection.findOne(query);
            res.send(result);
        })

        // Car Data Update
        app.patch('/cars/:id', async (req, res) => {
            const id = req.params.id;
            const updatedCar = req.body;

            const filter = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: {
                    ...updatedCar
                }
            };
            const result = await carCollection.updateOne(filter, updateDoc);
            res.send(result);
        });

        // Delete Car API
        app.delete('/cars/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };

            const result = await carCollection.deleteOne(query);
            res.send(result);
        });



        // Car Booking Related Apis
        app.post('/car-booking', async (req, res) => {
            const book = req.body;
            const result = await bookCollection.insertOne(book);
            res.send(result);
        })

        // my booking 
        app.get('/my_car_books', async (req, res) => {
            const email = req.query.email;

            if (!email) {
                return res.status(400).send({ error: "Email is required" });
            }

            const query = { applicant: email };
            const result = await bookCollection.find(query).toArray();

            const enrichedResult = await Promise.all(result.map(async (application) => {
                const carId = application.carId;
                const car = await carCollection.findOne({ _id: new ObjectId(carId) });

                if (car) {
                    application.imageUrl = car.imageUrl;
                    application.model = car.model;
                    application.price = car.price;
                }

                return application;
            }));

            res.send(enrichedResult);
        });

        // Route: DELETE /bookings/:id
        app.delete("/bookings/:id", async (req, res) => {
            const id = req.params.id;
            try {
                const result = await bookingCollection.deleteOne({ _id: new ObjectId(id) });
                res.send(result);
            } catch (err) {
                res.status(500).send({ error: "Failed to delete booking" });
            }
        });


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












