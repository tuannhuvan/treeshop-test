// ==================== MÔ HÌNH DỮ LIỆU MONGODB ====================
// Model định nghĩa cấu trúc dữ liệu cho collection Tree trong MongoDB
const mongoose = require('mongoose');

// Định nghĩa schema cho Tree với các quy tắc validation và giá trị mặc định
const treeSchema = new mongoose.Schema({
  // Tên cây - trường bắt buộc với tự động cắt khoảng trắng
  treename: { 
    type: String, 
    required: true, 
    trim: true 
  },
  
  // Mô tả cây - trường bắt buộc với tự động cắt khoảng trắng
  description: { 
    type: String, 
    required: true, 
    trim: true 
  },
  
  // Đường dẫn hình ảnh - mặc định là placeholder nếu không cung cấp
  image: { 
    type: String, 
    default: '/images/placeholder.svg', 
    trim: true 
  },
  
  // Giá cây - mặc định là 0
  price: { 
    type: Number, 
    default: 0 
  }
}, {
  // Chỉ định tên collection trong MongoDB
  collection: 'TreeCollection',
  // Tự động thêm trường createdAt và updatedAt
  timestamps: true
});

// Tạo và export Tree model
// Tham số: (tênModel, schema, tênCollection)
module.exports = mongoose.model('Tree', treeSchema, 'TreeCollection');
