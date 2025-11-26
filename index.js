const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0sp.xsshgji.mongodb.net/?retryWrites=true&w=majority`;
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    },
});

async function run() {
    try {
        // await client.connect();
        const db = client.db('skillSwapHub');
        const usersCollection = db.collection('users');
        const skillsCollection = db.collection('skills');

        console.log(" MongoDB connected successfully!");

        app.get('/users', async (req, res) => {
            try {
                const users = await usersCollection.find().toArray();
                res.send(users);
            } catch (error) {
                console.error("Error fetching users:", error);
                res.status(500).send({ message: 'Internal Server Error fetching users' });
            }
        });
  app.post('/users', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await usersCollection.findOne({ email });
    if (existingUser) {
      return res.send({ message: 'User already exists', insertedId: existingUser._id });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = { name, email, password: hashedPassword };
    const result = await usersCollection.insertOne(newUser);
    res.send(result);
  } catch (error) {
    console.error("Error inserting user:", error);
    res.status(500).send({ message: 'Internal Server Error inserting user' });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await usersCollection.findOne({ email });
    if (!user) return res.status(400).send({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).send({ message: "Invalid password" });

    res.send({ message: "Login successful", user: { name: user.name, email: user.email, _id: user._id } });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: "Login failed" });
  }
});

app.get('/skills/my-skills', async (req, res) => {
            const authorEmail = req.query.email;
            if (!authorEmail) {
                return res.status(400).send({ message: 'Author email is required for this route.' });
            }

            try {
                
                const query = { author: authorEmail };
                const mySkills = await skillsCollection.find(query).toArray();
                
                res.send(mySkills);

            } catch (error) {
                console.error("Error fetching user skills:", error);
                res.status(500).send({ message: 'Internal Server Error fetching user skills' });
            }
        });
        app.get('/skills', async (req, res) => {
            try {
                const skills = await skillsCollection.find().toArray();
                res.send(skills);
            } catch (error) {
                console.error("Error fetching all skills:", error);
                res.status(500).send({ message: 'Internal Server Error fetching all skills' });
            }
        });

        app.get('/skills/latest', async (req, res) => {
    try {
        const latestSkills = await skillsCollection.find().sort({createdAt: -1 }).limit(3).toArray();
        res.send(latestSkills);
    } catch (error) {
        console.error("Error fetching latest skills:", error);
        res.status(500).send({ message: 'Internal Server Error fetching latest skills' });
    }
});
 app.get('/skills/:id', async (req, res) => {
            const { id } = req.params;
            try {
                const skill = await skillsCollection.findOne({ _id: new ObjectId(id) });
                if (!skill) return res.status(404).send({ message: 'Skill not found' });
                res.send(skill);
            } catch (error) {
                if (error.name === 'BSONTypeError' || error.message.includes('ObjectId')) {
                    return res.status(400).send({ message: 'Invalid Skill ID format.' });
                }
                console.error("Error fetching skill by ID:", error);
                res.status(500).send({ message: 'Internal Server Error fetching skill' });
            }
        });

        app.post('/skills', async (req, res) => {
            const newSkill = req.body;
            try {
                const result = await skillsCollection.insertOne(newSkill);
                res.send(result);
            } catch (error) {
                console.error("Error inserting new skill:", error);
                res.status(500).send({ message: 'Internal Server Error inserting skill' });
            }
        });

        app.patch('/skills/:id', async (req, res) => {
            const { id } = req.params;
            const updates = { $set: req.body };
            try {
                const result = await skillsCollection.updateOne({ _id: new ObjectId(id) }, updates);
                res.send(result);
            } catch (error) {
                if (error.name === 'BSONTypeError' || error.message.includes('ObjectId')) {
                    return res.status(400).send({ message: 'Invalid Skill ID format for update.' });
                }
                console.error("Error updating skill:", error);
                res.status(500).send({ message: 'Internal Server Error updating skill' });
            }
        });

        app.delete('/skills/:id', async (req, res) => {
            const { id } = req.params;
            try {
                const result = await skillsCollection.deleteOne({ _id: new ObjectId(id) });
                res.send(result);
            } catch (error) {
                if (error.name === 'BSONTypeError' || error.message.includes('ObjectId')) {
                    return res.status(400).send({ message: 'Invalid Skill ID format for deletion.' });
                }
                console.error("Error deleting skill:", error);
                res.status(500).send({ message: 'Internal Server Error deleting skill' });
            }
        });


        app.get('/', (req, res) => {
            res.send('SkillSwapHub Backend Running ✅');
        });

    } finally {
        // client.close();
    }
}

run().catch(console.dir);

app.listen(port, () => {
    console.log(`Server running on port ${port}`);})