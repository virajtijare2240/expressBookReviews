
const express = require('express');
const axios = require('axios');

let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (isValid(username)) {
        return res.status(409).json({
            message: "User already exists"
        });
    }

    users.push({ username, password });

    return res.status(200).json({
        message: "User successfully registered"
    });
});

// Normal API: Get all books
public_users.get('/', (req, res) => {
    return res.status(200).json(books);
});

// Normal API: Get book by ISBN
public_users.get('/isbn/:isbn', (req, res) => {
    const book = books[req.params.isbn];

    if (!book) {
        return res.status(404).json({ message: "Book not found" });
    }

    return res.status(200).json(book);
});

// Normal API: Get books by author
public_users.get('/author/:author', (req, res) => {
    const result = Object.values(books).filter(
        book => book.author.toLowerCase() ===
        req.params.author.toLowerCase()
    );

    return res.status(200).json(result);
});

// Normal API: Get books by title
public_users.get('/title/:title', (req, res) => {
    const result = Object.values(books).filter(
        book => book.title.toLowerCase() ===
        req.params.title.toLowerCase()
    );

    return res.status(200).json(result);
});

// Normal API: Get book reviews
public_users.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (books[isbn]) {
        return res.status(200).json(books[isbn].reviews);
    }

    return res.status(404).json({ message: "Book not found" });
});

// AXIOS: Get all books using async/await
public_users.get('/asyncbooks', async (req, res) => {
    try {
        const response = await axios.get('http://localhost:5000/');
        return res.status(200).json(response.data);
    } catch (error) {
        return res.status(500).json({ message: "Error retrieving books" });
    }
});

// AXIOS: Get book by ISBN using Promise
public_users.get('/asyncisbn/:isbn', (req, res) => {
    axios.get(`http://localhost:5000/isbn/${encodeURIComponent(req.params.isbn)}`)
        .then(response => res.status(200).json(response.data))
        .catch(error => res.status(error.response?.status || 500).json({
            message: "Error retrieving book"
        }));
});

// AXIOS: Get books by author using async/await
public_users.get('/asyncauthor/:author', async (req, res) => {
    try {
        const author = encodeURIComponent(req.params.author);
        const response = await axios.get(`http://localhost:5000/author/${author}`);
        return res.status(200).json(response.data);
    } catch (error) {
        return res.status(500).json({ message: "Error retrieving books by author" });
    }
});

// AXIOS: Get books by title using async/await
public_users.get('/asynctitle/:title', async (req, res) => {
    try {
        const title = encodeURIComponent(req.params.title);
        const response = await axios.get(`http://localhost:5000/title/${title}`);
        return res.status(200).json(response.data);
    } catch (error) {
        return res.status(500).json({ message: "Error retrieving books by title" });
    }
});

module.exports.general = public_users;
