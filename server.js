// server.js
const express = require('express')
const cors = require('cors')
const { PiNetwork } = require('pi-sdk')

const app = express()
app.use(cors())
app.use(express.json())

// Initialize Pi SDK
PiNetwork.init({
  version: "2.0",
  sandbox: true, // Testnet mode
  clientId: process.env.PI_CLIENT_ID,
  clientSecret: process.env.PI_CLIENT_SECRET
})

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Louable Pi Backend is running!' })
})

// Create payment endpoint
app.post('/create-payment', async (req, res) => {
  try {
    const { amount, recipient, memo } = req.body
    
    if (!amount || !recipient) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const payment = await PiNetwork.createPayment({
      amount: String(amount),
      memo: memo || 'Chocolate order',
      recipient,
      metadata: { 
        purpose: 'ecommerce_test',
        timestamp: new Date().toISOString()
      }
    })

    res.json({ 
      paymentId: payment.id,
      status: 'CREATED',
      message: 'Payment created successfully'
    })
  } catch (error) {
    console.error('Create payment error:', error)
    res.status(500).json({ 
      error: error.message || 'Failed to create payment' 
    })
  }
})

// Submit payment endpoint
app.post('/submit-payment', async (req, res) => {
  try {
    const { paymentId } = req.body
    
    if (!paymentId) {
      return res.status(400).json({ error: 'Missing paymentId' })
    }

    const result = await PiNetwork.submitPayment(paymentId)
    
    res.json({ 
      status: result.status,
      message: 'Payment submitted successfully'
    })
  } catch (error) {
    console.error('Submit payment error:', error)
    res.status(500).json({ 
      error: error.message || 'Failed to submit payment' 
    })
  }
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})