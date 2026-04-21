# Tree Shop - Hướng dẫn thiết lập và sử dụng

## 📖 Tóm tắt tiếng Việt

**Tree Shop** là ứng dụng web quản lý cửa hàng cây cảnh được xây dựng bằng:
- **Backend**: Node.js + Express.js
- **Database**: MongoDB với Mongoose ODM
- **Frontend**: EJS template engine + Bootstrap (Materio theme)
- **Chức năng**: CRUD đầy đủ (Tạo, Đọc, Cập nhật, Xóa) cây cảnh

### Tính năng chính:
- ✅ Thêm/sửa/xóa cây cảnh
- ✅ Upload hình ảnh
- ✅ Tìm kiếm cây cảnh
- ✅ Xóa hàng loạt
- ✅ Reset toàn bộ dữ liệu
- ✅ Giao diện responsive

---

# Tree Shop - Setup & Usage Guide (English)

## 🔌 Prerequisites

Before running this project, ensure you have:
- **Node.js** (v14 or higher) - Download from https://nodejs.org
- **MongoDB** (v4.4 or higher) - Download from https://www.mongodb.com/try/download/community
- **npm** (comes with Node.js)

---

## 📥 Installation

### Step 1: Install Dependencies
```bash
npm install
```

This will install all packages listed in `package.json`:
- express (web framework)
- mongoose (MongoDB ORM)
- multer (file upload)
- ejs (templating engine)
- method-override (HTTP method override)

### Step 2: Start MongoDB

**Windows:**
```bash
# Open Command Prompt and run:
mongod
```

**macOS/Linux:**
```bash
mongod
```

MongoDB should start on `localhost:27017`

### Step 3: Run the Server

```bash
npm start
```

Or with auto-reload during development:
```bash
npx nodemon app.js
```

You should see:
```
MongoDB connected
Tree Shop → http://localhost:3000
```

---

## 🌐 Accessing the Application

Open your browser and navigate to:
```
http://localhost:3000
```

You should see the Tree Shop dashboard with an empty tree collection.

---

## 📝 Features

### 1. Add New Tree
- Fill in the form with:
  - **Tree Name** (required)
  - **Description** (required)
  - **Image** (optional - uploaded file or URL)
- Click "Add Tree" to save
- Tree appears in the table below

### 2. Edit Tree
- Click the edit icon (pencil) in the table
- Modify tree details
- Optionally upload a new image
- Click "Save Changes"

### 3. Delete Tree
- Click the delete icon (trash) in the table
- Confirm deletion
- Tree is removed from collection and image file is deleted

### 4. Reset All
- Click "Reset All" button
- Confirms deletion of all trees and images
- Use with caution!

### 5. Search (Placeholder)
- Search bar in top navigation (functionality ready to implement)

---

## 🛠️ Configuration

### MongoDB Connection
Located in `app.js` line 15:
```javascript
mongoose.connect('mongodb://localhost:27017/treeShop', { ... })
```

**To change database name**: Replace `treeShop` with your database name

### Server Port
Located in `app.js` line 11:
```javascript
const PORT = process.env.PORT || 3000;
```

**To change port**: Set environment variable or edit default:
```bash
PORT=8000 npm start
```

### File Upload Limits
Located in `app.js` line 33:
```javascript
upload = multer({ ... limits: { fileSize: 5 * 1024 * 1024 }, ... })
```

**To change max file size**: Modify the limit (currently 5MB)

---

## 📁 File & Data Synchronization

### Directory Structure to Maintain
```
public/
├── images/                    # Auto-created, stores uploaded images
│   └── placeholder.svg        # Must exist (default image)
└── css/
    ├── admin.css
    └── style.css

views/
├── index.ejs                  # Must exist - home page
├── edit.ejs                   # Must exist - edit page
├── about.ejs
├── layout.ejs
└── partials/
    ├── header.ejs             # Must exist
    ├── navigation.ejs         # Must exist
    ├── sidebar.ejs
    ├── footer.ejs
    ├── scripts.ejs            # Must exist
    └── topbar.ejs
```

### Database Synchronization
- **Database**: `treeShop` (auto-created on first run)
- **Collection**: `TreeCollection` (auto-created on first tree)
- **Fields**: treename, description, image, price, createdAt, updatedAt

### Image Path Format
```
Database stores:     /images/1698765432-tree1.jpg
Filesystem stores:   public/images/1698765432-tree1.jpg
Browser accesses:    http://localhost:3000/images/1698765432-tree1.jpg
```

---

## 🧪 Testing the Application

### Test 1: Add a Tree
1. Go to http://localhost:3000
2. Fill in form:
   - Tree Name: "Phong Lan"
   - Description: "A beautiful orchid"
   - Image: Leave empty (will use placeholder)
3. Click "Add Tree"
4. ✅ Should see success message and tree in table

### Test 2: Add Tree with Image
1. Click "Browse" to upload an image
2. Select any .jpg/.png file from your computer
3. Fill in form details
4. Click "Add Tree"
5. ✅ Image should appear in table

### Test 3: Edit Tree
1. Click edit icon on any tree
2. Change the tree name
3. Click "Save Changes"
4. ✅ Should redirect and show updated tree

### Test 4: Delete Tree
1. Click delete icon on any tree
2. Confirm deletion
3. ✅ Tree should disappear from table

### Test 5: Error Handling
1. Try to add tree with empty name
2. ✅ Should show error message and preserve form data

---

## 🐛 Troubleshooting

### Issue: MongoDB Connection Error
```
MongoDB error: Error: connect ECONNREFUSED
```
**Solution**: 
- Make sure MongoDB is running (`mongod` command)
- Check MongoDB is listening on port 27017

### Issue: Port 3000 Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution**:
```bash
PORT=3001 npm start
```

### Issue: Images Not Uploading
```
Error: Image must be smaller than 5MB.
```
**Solution**:
- Use image smaller than 5MB
- Check allowed formats: JPG, PNG, GIF, WebP, SVG

### Issue: Module Not Found
```
Error: Cannot find module 'express'
```
**Solution**:
```bash
npm install
```

### Issue: Views Not Found
```
Error: Failed to lookup view "index"
```
**Solution**:
- Verify all .ejs files exist in `views/` folder
- Check file names match exactly (case-sensitive on Linux)

### Issue: CSS/Images Not Loading
**Solution**:
- Check browser console for 404 errors
- Verify files exist in `public/` folder
- Clear browser cache (Ctrl+Shift+Del)

---

## 📋 Data Verification Checklist

Run this checklist to ensure everything is properly synchronized:

```
Setup Verification:
[ ] Node.js installed: node --version
[ ] MongoDB installed: mongod --version
[ ] Dependencies installed: npm list (should not error)
[ ] MongoDB running: Check port 27017
[ ] Server starting: npm start shows no errors

Folder/File Verification:
[ ] public/images/ folder exists
[ ] placeholder.svg exists in public/images/
[ ] All .ejs files present in views/
[ ] views/partials/ has all partial files
[ ] public/css/ has admin.css and style.css

Database Verification (after first tree addition):
[ ] Database "treeShop" exists in MongoDB
[ ] Collection "TreeCollection" exists
[ ] First tree document created successfully
[ ] Image file saved to public/images/

Functional Verification:
[ ] Can add tree with all fields
[ ] Can upload image successfully
[ ] Can see image in list
[ ] Can edit tree properties
[ ] Can edit/replace image
[ ] Can delete single tree
[ ] Can delete all trees
[ ] Error messages display correctly
```

---

## 🚀 Performance Tips

### For Development
- Use `npx nodemon app.js` for auto-reload
- Open DevTools (F12) to check console
- Check network tab for image loading

### For Production
- Set `NODE_ENV=production`
- Use process manager: `pm2 start app.js`
- Consider database backup strategy
- Implement image cleanup for orphaned files

---

## 📚 Additional Resources

- **Express.js**: https://expressjs.com
- **MongoDB**: https://docs.mongodb.com
- **Mongoose**: https://mongoosejs.com
- **EJS**: https://ejs.co
- **Multer**: https://github.com/expressjs/multer

---

## 🔒 Security Considerations

✅ Already implemented:
- Image file type validation
- File size limits (5MB)
- Input sanitization (trim whitespace)
- Whitelist MIME types only

⚠️ For production:
- Add user authentication
- Implement rate limiting
- Add CORS if needed
- Validate file extensions
- Store files outside public folder
- Use S3 or cloud storage

---

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review PROJECT_DOCUMENTATION.md for detailed info
3. Check browser console (F12) for errors
4. Check terminal/console output
5. Verify all prerequisites are installed

---

**Last Updated**: April 21, 2026  
**Version**: 1.0.0  
**Status**: Development
