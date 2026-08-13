# 2026 Firebase Tutorial

## Issues

### Webpack Dev Server
While setting up webpack, I was facing issues with `cannot GET /`.
Solution to it was actually fairly straightforward but it took awhile.

I did use this code provided by webpack:

```JavaScript
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  // ...
    devServer: {
        static: {
            directory: path.join(__dirname, "public"),
        },
        compress: true,
        port: 9000,
    },
};
```

I still had issues and did not realise I needed to add and change things.

This is the `webpack.config.js` that I figured out:
```JavaScript
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
    mode: "development",
    devServer: {
        static: {
            directory: path.join(__dirname, "dist"),
        },
        compress: true,
        port: 9000,
    },
};
```

### CSS not loading
After solving the webpack dev server issue, I realised that the CSS is not being
used.

Simple fix. I did not link the CSS proper:
```HTML
<!DOCTYPE html>
<head>
    <!-- ... -->
    <!-- Below is the added code -->
    <link rel="stylesheet" href="main.css">
</head>

<body>
    <!-- ... -->
</body>
```

### Firebase Issue
I could provide email, name, password and login but I was unable to submit a message. When clicking "send", I received this error:
```bash
Function collection() cannot be called with an empty path.
```

A quick Google search, Gemini returns this information:
```
This Cloud Firestore error means you are passing an undefined, null, or empty string "" as the collection path inside your Firebase collection() function call. Firestore requires a valid, non-empty string path to locate a collection.
```

So my thought process was to check if I have an empty parameter.

I do have the 2 parameters needed. I checked the [documetation](https://firebase.google.com/docs/firestore/query-data/queries) as well.

Well turns out, I was slightly blind and the solution was simple. 

In `index.js`:
```JavaScript
// ...
addDoc(collection(db, guestbook), {
            text: input.value,
            timestamp: Date.now(),
            name: auth.currentUser.displayName,
            userId: auth.currentUser.uid,
        });
// ...
```

the word `guestbook` was a variable and not a string.

So it was changed to:
```JavaScript
// ...
addDoc(collection(db, "guestbook"), {
            text: input.value,
            timestamp: Date.now(),
            name: auth.currentUser.displayName,
            userId: auth.currentUser.uid,
        });
// ...
```