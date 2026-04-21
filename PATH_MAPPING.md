# Path Mapping & Synchronization Reference

This document maps all file paths across the application and ensures data consistency.

---

## 🗂️ Complete File Path Reference

### Configuration Files
```
Root Level:
├── app.js                    → Express server + all routes
├── package.json              → Dependencies configuration
├── package-lock.json         → Locked dependency versions
├── README.md                 → Setup & usage guide
├── PROJECT_DOCUMENTATION.md  → Technical documentation
└── PATH_MAPPING.md          → This file
```

### Model Files
```
models/
└── Tree.js                   → MongoDB Tree schema & model
                               Collection: TreeCollection
                               Fields: treename, description, image, price, timestamps
```

### Static Files (Served from `/public` via `express.static`)
```
public/
├── images/                   → Uploaded images directory
│   └── placeholder.svg       → Default image if none provided
│   └── [timestamp]-[filename].ext  → Uploaded images (dynamic)
│
└── css/
    ├── admin.css            → Custom admin styles
    ├── style.css            → Global styles
    └── materio-assets/      → External template assets
```

### View Templates (EJS files)
```
views/
├── index.ejs                 → Home page - tree list + add form
├── edit.ejs                  → Edit tree form
├── about.ejs                 → About page
├── layout.ejs                → Base layout template
│
└── partials/                 → Reusable components (included via <%- include() %>)
    ├── header.ejs            → HTML head + CSS imports
    ├── navigation.ejs        → Top navigation bar
    ├── sidebar.ejs           → Left sidebar menu
    ├── topbar.ejs            → Secondary toolbar
    ├── footer.ejs            → Footer component
    └── scripts.ejs           → JavaScript imports + </html>
```

---

## 🔄 Path Synchronization Matrix

### How Paths Flow Through the Application

#### 1. IMAGE UPLOAD FLOW

**Request**:
```
Browser Form Submit
    ↓
POST /trees (with file)
    ↓
Multer Configuration (app.js line 24-33)
```

**Multer Storage Configuration**:
```javascript
destination: path.join(__dirname, 'public', 'images')
// Produces: C:\path\to\project\public\images
filename: Date.now() + '-' + originalname
// Produces: 1698765432-tree1.jpg
```

**File Saved To**:
```
Filesystem: d:\...\public\images\1698765432-tree1.jpg
```

**Stored in Database**:
```javascript
image: '/images/1698765432-tree1.jpg'
// Note: Leading slash, relative to public folder
```

**Browser Accesses**:
```
URL: http://localhost:3000/images/1698765432-tree1.jpg
     ↓
express.static('public')  // Maps /images/* to public/images/*
     ↓
Displays: d:\...\public\images\1698765432-tree1.jpg
```

---

#### 2. IMAGE DELETION FLOW

**When Deleting Tree**:
```
DELETE /trees/:id
    ↓
Get tree from MongoDB
    ↓
Extract tree.image: '/images/1698765432-tree1.jpg'
    ↓
Convert to filesystem path:
path.join(__dirname, 'public', tree.image.replace(/^\//, ''))
    ↓
Result: d:\...\public\images\1698765432-tree1.jpg
    ↓
fs.unlinkSync(path)  // Delete file
    ↓
Delete document from MongoDB
```

**Key Function** (app.js line 131):
```javascript
const p = path.join(__dirname, 'public', tree.image.replace(/^\//, ''));
//     ^                        ^         ^    ^         ^ 
//     absolute path constructor | file system path | remove leading /
```

---

#### 3. TEMPLATE INCLUDE FLOW

**How EJS Partials Are Assembled**:

```
views/index.ejs
    ├── <%- include('partials/header') %>
    │       ↓
    │       views/partials/header.ejs
    │       └── <title><%= title %> | Tree Shop</title>
    │       └── Links to /materio-assets/...
    │       └── Links to /admin.css
    │       └── <body>
    │
    ├── <%- include('partials/navigation') %>
    │       ↓
    │       views/partials/navigation.ejs
    │       └── <nav> ... </nav>
    │
    ├── <main content>
    │
    └── <%- include('partials/footer') %>
            ↓
            views/partials/footer.ejs
            └── Footer HTML

Note: scripts.ejs includes closing </html> tag
```

---

## 📊 Path Variables & Constants

### In app.js

```javascript
__dirname                    // Absolute path to project root
path.join(__dirname, 'public', 'images')
                            // → d:\...\public\images

'/images/'                  // URL path (from browser)
'/materio-assets/'          // Template asset path
```

### In EJS Templates

```ejs
<%= title %>               <!-- Variable from controller -->
<%= tree.image %>          <!-- Database field: /images/filename -->
<% trees.forEach(...) %>   <!-- Loop through array -->
```

### Key Path Functions

```javascript
// Convert DB path to filesystem path
path.join(__dirname, 'public', imagePath.replace(/^\//, ''))

// Check file exists
fs.existsSync(filePath)

// Delete file
fs.unlinkSync(filePath)
```

---

## 🎯 Static File Serving

### Express Configuration
```javascript
app.use(express.static(path.join(__dirname, 'public')));
```

### Maps These Requests
```
Browser Request          →  Filesystem Location
/images/filename.jpg     →  public/images/filename.jpg
/css/admin.css          →  public/css/admin.css
/css/style.css          →  public/css/style.css
/materio-assets/...     →  public/materio-assets/...
```

### CSS Import Paths in Header
```html
<!-- These are relative to public folder -->
<link rel="stylesheet" href="/admin.css" />
<link rel="stylesheet" href="/materio-assets/vendor/css/..." />
```

---

## 🗄️ MongoDB Collection Mapping

### Database Structure
```
MongoDB Server: localhost:27017
Database: treeShop
Collection: TreeCollection

Document Structure:
{
  _id: ObjectId("..."),
  treename: "Phong Lan",
  description: "Beautiful orchid",
  image: "/images/1698765432-tree1.jpg",    ← Stored path
  price: 0,
  createdAt: ISODate("2024-11-01T12:34:56"),
  updatedAt: ISODate("2024-11-01T12:34:56")
}
```

### Path Field Details
- **Field Name**: `image`
- **Format**: `/images/[filename]` (always starts with /)
- **Default**: `/images/placeholder.svg`
- **Constraints**: Must be valid image path or placeholder

---

## ✅ Synchronization Verification

### Before Application Start
```
Check These Paths Exist:
✓ models/Tree.js
✓ views/index.ejs
✓ views/edit.ejs
✓ views/about.ejs
✓ views/partials/header.ejs
✓ views/partials/navigation.ejs
✓ views/partials/sidebar.ejs
✓ views/partials/footer.ejs
✓ views/partials/scripts.ejs
✓ public/css/admin.css
✓ public/css/style.css
✓ public/images/placeholder.svg
```

### During Operation
```
Verify These Relationships:
✓ Every tree.image in DB starts with /images/
✓ Every image file in public/images/ has unique name
✓ No orphaned files (images with no DB reference)
✓ No missing files (DB references non-existent images)
✓ All EJS includes resolve to existing files
✓ All CSS links resolve to files in public/css/
```

### After File Operations
```
Check After Each:
✓ Add: Image saved to disk AND path stored in DB
✓ Edit: Old image deleted AND new path in DB
✓ Delete: Image file removed AND document removed from DB
✓ Reset: All files deleted AND collection cleared
```

---

## 🔗 Route-to-Template Mapping

| Route | Template | Context Data |
|-------|----------|--------------|
| GET / | index.ejs | trees, errors, formData, success |
| GET /about | about.ejs | title |
| GET /trees/:id/edit | edit.ejs | tree, errors, title |
| POST /trees | Redirect / | success message |
| PUT /trees/:id | Redirect / | success message |
| DELETE /trees/:id | Redirect / | - |
| POST /trees/reset | Redirect / | success message |

---

## 📋 Data Flow Diagram

```
User Interaction
    ↓
Browser Request
    ↓
app.js Route Handler
    ├─ GET: Fetch from MongoDB → Render EJS Template
    ├─ POST: Validate → Multer Upload → Save to DB → Redirect
    ├─ PUT: Validate → Multer Upload → Delete old file → Update DB
    └─ DELETE: Delete file → Remove from DB → Redirect
    ↓
Database (MongoDB)
    └─ Collection: TreeCollection
       ├─ Field: image (path to file)
       └─ File System: public/images/...

Browser renders HTML
    ↓
img src="/images/filename"
    ↓
express.static maps to public/images/filename
    ↓
Image displays
```

---

## 🚨 Common Path Issues & Fixes

### Issue 1: Image Not Displaying
```
Symptom: Image shows as broken in table
Cause: Path mismatch between DB and filesystem
Fix: Verify path.replace(/^\//, '') works correctly
```

### Issue 2: Upload Fails Silently
```
Symptom: File upload completes but no image saved
Cause: public/images folder doesn't exist or not writable
Fix: mkdir -p public/images && chmod 755 public/images
```

### Issue 3: CSS Not Loading
```
Symptom: Page looks unstyled
Cause: express.static path incorrect
Fix: Verify public/css/ files exist, restart server
```

### Issue 4: EJS Include Errors
```
Symptom: "Error: Failed to lookup view"
Cause: Partial file missing or path incorrect
Fix: Check views/partials/ folder has all required files
```

---

## 📐 Path Components Reference

### URL Path Components
```
http://localhost:3000/images/tree1.jpg
↑      ↑         ↑     ↑      ↑
|      |         |     |      └─ filename
|      |         |     └─ served from public/ (express.static)
|      |         └─ server port
|      └─ server host
└─ protocol
```

### Filesystem Path Components
```
d:\06.Works\FPT Aptech\MongoDb\t2502e-testFinal-Tree\public\images\tree1.jpg
↑                                                    ↑                ↑
└─ drive letter                                      └─ public folder └─ filename
```

### Database Path Component
```
"/images/tree1.jpg"
↑                 ↑
└─ leading slash  └─ filename
   (relative to public/)
```

---

## 🔐 Path Security Notes

1. **Sanitize Input**: Filenames generated with `Date.now()` prefix
2. **Validate Paths**: All paths validated before file operations
3. **Whitelist Types**: Only image MIME types accepted
4. **Size Limits**: 5MB max file size enforced
5. **Path Traversal**: No `..` allowed in paths

---

**Last Updated**: April 21, 2026  
**Sync Status**: All paths verified ✓  
**Version**: 1.0.0
