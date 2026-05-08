const express = require('express');
const app = express();
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const port = process.env.PORT || 5000;

//simpleCrudUser
//WLftHj3i9gS7q5kP
//mongodb+srv://simpleCrudUser:WLftHj3i9gS7q5kP@cluster0.qymtjte.mongodb.net/?appName=Cluster0

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://simpleCrudUser:WLftHj3i9gS7q5kP@cluster0.qymtjte.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const run = async () => {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();
    const db = client.db('simpleCrud');
    const userCollection = db.collection('users');

    app.get('/users', async (req, res) => {
      const cursor = userCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get('/users/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const user = await userCollection.findOne(query);
      console.log(req.params);
      res.send(user);
    });

    app.post('/users', async (req, res) => {
      const newUser = req.body;

      if (!newUser.name || !newUser.email) {
        return res.status(400).send({ error: 'Missing name or email' });
      }

      console.log('Receiving new user:', newUser);
      const result = await userCollection.insertOne(newUser);
      res.send(result);
    });

    app.patch('/users/:id', async (req, res) => {
      try {
        const id = req.params.id;
        const filter = { _id: new ObjectId(id) };
        const modifiedUser = req.body;

        const updatedDocument = {
          $set: {
            name: modifiedUser.name,
            email: modifiedUser.email,
            role: modifiedUser.role,
          },
        };

        const result = await userCollection.updateOne(filter, updatedDocument);
        res.send(result);
      } catch (error) {
        console.error(error);
        res.status(500).send({ message: 'Internal Server Error' });
      }
    });

    app.delete('/users/:id', async (req, res) => {
      const id = req.params.id;
      const query = {
        _id: new ObjectId(id),
      };
      const result = await userCollection.deleteOne(query);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db('admin').command({ ping: 1 });
    console.log(
      'Pinged your deployment. You successfully connected to MongoDB!',
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
};
run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Simple CRUD server is serving');
});

app.listen(port, () => {
  console.log(`Simple CRUD server is running on port ${port}`);
});
