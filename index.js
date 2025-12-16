const express = require("express");
const bodyParser = require("body-parser");
const plivo = require("plivo");
require("dotenv").config();

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

const BASE_URL = "https://scrappiest-unstreamed-rhonda.ngrok-free.dev";


const client = new plivo.Client(
  process.env.PLIVO_AUTH_ID,
  process.env.PLIVO_AUTH_TOKEN
);


app.get("/call", async (req, res) => {
  const toNumber = req.query.to;

  try {
    await client.calls.create(
      process.env.PLIVO_FROM_NUMBER,
      toNumber,
      `${BASE_URL}/ivr/welcome`
    );
    res.send("Outbound call initiated!");
  } catch (err) {
    res.status(500).send(err.message);
  }
});


app.all("/ivr/welcome", (req, res) => {
  res.type("text/xml");
  res.send(`
<Response>
  <GetDigits action="${BASE_URL}/ivr/language" method="POST" timeout="7" numDigits="1">
    <Speak>Welcome to Inspire Works.</Speak>
    <Speak>Press 1 for English.</Speak>
    <Speak>Press 2 for Spanish.</Speak>
  </GetDigits>
</Response>
`);
});



app.all("/ivr/language", (req, res) => {
  const digit = req.body.Digits;
  res.type("text/xml");

  if (digit === "1") {
    res.send(`
<Response>
  <GetDigits action="${BASE_URL}/ivr/english" method="POST" timeout="7" numDigits="1">
    <Speak>Press 1 to hear a message.</Speak>
    <Speak>Press 2 to talk to an associate.</Speak>
  </GetDigits>
</Response>
`);
  } else if (digit === "2") {
    res.send(`
<Response>
  <GetDigits action="${BASE_URL}/ivr/spanish" method="POST" timeout="7" numDigits="1">
    <Speak>Presione 1 para escuchar un mensaje.</Speak>
    <Speak>Presione 2 para hablar con un agente.</Speak>
  </GetDigits>
</Response>
`);
  } else {
    res.send(`
<Response>
  <Speak>Invalid option.</Speak>
  <Redirect>${BASE_URL}/ivr/welcome</Redirect>
</Response>
`);
  }
});


app.all("/ivr/english", (req, res) => {
  const digit = req.body.Digits;
  res.type("text/xml");

  if (digit === "1") {
    res.send(`
<Response>
  <Play>https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3</Play>
</Response>
`);
  } else if (digit === "2") {
    res.send(`
<Response>
  <Speak>Connecting you to an associate.</Speak>
  <Dial callerId="${process.env.PLIVO_FROM_NUMBER}">
    <Number>${process.env.ASSOCIATE_NUMBER}</Number>
  </Dial>
</Response>
`);
  } else {
    res.send(`
<Response>
  <Redirect>${BASE_URL}/ivr/welcome</Redirect>
</Response>
`);
  }
});


app.all("/ivr/spanish", (req, res) => {
  const digit = req.body.Digits;
  res.type("text/xml");

  if (digit === "1") {
    res.send(`
<Response>
  <Play>https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3</Play>
</Response>
`);
  } else if (digit === "2") {
    res.send(`
<Response>
  <Speak>Conectándolo con un agente.</Speak>
  <Dial callerId="${process.env.PLIVO_FROM_NUMBER}">
    <Number>${process.env.ASSOCIATE_NUMBER}</Number>
  </Dial>
</Response>
`);
  } else {
    res.send(`
<Response>
  <Redirect>${BASE_URL}/ivr/welcome</Redirect>
</Response>
`);
  }
});


app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
