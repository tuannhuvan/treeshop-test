// Ứng dụng quản lý cửa hàng cây cảnh TreeShop
// Sử dụng Express.js, MongoDB với Mongoose, và EJS cho template engine

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Tree = require("./models/Tree");

// Khởi tạo ứng dụng Express
const app = express();
const PORT = process.env.PORT || 3000;

// Cấu hình kết nối MongoDB
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/treeShop";

// Hình ảnh mặc định cho cây cảnh
const DEFAULT_IMAGE =
  "https://down-vn.img.susercontent.com/file/33b0649bf349dee1c54f59d35820c54b.webp";

// Danh sách tùy chọn hình ảnh cho cây cảnh
const imageOptions = [
  DEFAULT_IMAGE,
  "https://gcs.tripi.vn/public-tripi/tripi-feed/img/473672qrs/lan-ho-diep-581636.jpg",
];

// Cấu hình template engine EJS
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware để parse dữ liệu từ form
app.use(express.urlencoded({ extended: true }));

// Cung cấp file tĩnh từ thư mục public
app.use(express.static(path.join(__dirname, "public")));

// Kết nối đến MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB TreeShop database.");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });

// Dữ liệu form mặc định cho việc tạo cây mới
const defaultForm = {
  treename: "",
  description: "",
  image: DEFAULT_IMAGE,
};

// Hàm chuẩn hóa dữ liệu đầu vào từ form
const normalizeTreeInput = (body) => ({
  treename: body.treename ? body.treename.trim() : "",
  description: body.description ? body.description.trim() : "",
  image: body.image ? body.image.trim() : "",
});

// Hàm escape ký tự đặc biệt cho regex trong MongoDB
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Hàm lấy thông báo lỗi phù hợp
const getErrorMessage = (error) => {
  if (error && error.name === "CastError") {
    return "Khong tim thay san pham.";
  }

  return "Da xay ra loi. Vui long thu lai.";
};

// Hàm render form với cấu hình tùy chỉnh
const renderForm = (res, config) => {
  res.status(config.statusCode || 200).render("tree-form", {
    title: config.title,
    action: config.action,
    submitLabel: config.submitLabel,
    formHeading: config.formHeading,
    formDescription: config.formDescription,
    activePage: config.activePage || "create",
    formData: config.formData || { ...defaultForm },
    error: config.error || "",
    message: config.message || "",
    treeId: config.treeId || "",
    searchQuery: config.searchQuery || "",
    imageOptions,
  });
};

// ==================== CÁC ROUTE CHÍNH ====================

// Route gốc - chuyển hướng đến danh sách cây
app.get("/", (req, res) => {
  return res.redirect("/trees");
});

// Route hiển thị danh sách cây với chức năng tìm kiếm
app.get("/trees", async (req, res) => {
  // Lấy query tìm kiếm từ URL
  const searchQuery = req.query.q ? req.query.q.trim() : "";

  // Tạo filter cho MongoDB dựa trên query tìm kiếm
  const filter = searchQuery
    ? {
        $or: [
          { treename: { $regex: escapeRegex(searchQuery), $options: "i" } },
          { description: { $regex: escapeRegex(searchQuery), $options: "i" } },
        ],
      }
    : {};

  // Lấy danh sách cây từ database, sắp xếp theo ID giảm dần (mới nhất trước)
  const trees = await Tree.find(filter).sort({ _id: -1 });

  // Render view danh sách cây
  res.render("tree-list", {
    title: "Danh sach san pham",
    activePage: "list",
    trees,
    error: "",
    message: req.query.message || "",
    searchQuery,
    imageOptions,
  });
});

// Route trang giới thiệu
app.get("/about", (req, res) => {
  res.render("about", {
    title: "Gioi thieu",
    activePage: "about",
    searchQuery: "",
  });
});

// ==================== ROUTE TẠO MỚI CÂY ====================

// Route hiển thị form tạo cây mới
app.get("/trees/new", (req, res) => {
  renderForm(res, {
    title: "Them san pham",
    action: "/trees/add",
    submitLabel: "Them san pham",
    formHeading: "Tao moi san pham",
    formDescription: "Nhap thong tin cay canh de them vao he thong.",
    message: req.query.message || "",
    searchQuery: "",
  });
});

// Route xử lý tạo cây mới (POST)
app.post("/trees/add", async (req, res) => {
  // Chuẩn hóa dữ liệu đầu vào
  const { treename, description, image } = normalizeTreeInput(req.body);

  // Validation: kiểm tra tên và mô tả có rỗng không
  if (!treename || !description) {
    return renderForm(res, {
      statusCode: 400,
      title: "Them san pham",
      action: "/trees/add",
      submitLabel: "Them san pham",
      formHeading: "Tao moi san pham",
      formDescription: "Nhap thong tin cay canh de them vao he thong.",
      formData: { treename, description, image },
      error: "Ten san pham va mo ta la bat buoc.",
    });
  }

  // Tạo cây mới trong database
  await Tree.create({
    treename,
    description,
    image: image || DEFAULT_IMAGE,
  });

  // Chuyển hướng về danh sách với thông báo thành công
  return res.redirect("/trees?message=Them+san+pham+thanh+cong");
});

// ==================== ROUTE CHỈNH SỬA CÂY ====================

// Route hiển thị form chỉnh sửa cây
app.get("/trees/:id/edit", async (req, res) => {
  try {
    // Tìm cây theo ID
    const tree = await Tree.findById(req.params.id);

    // Nếu không tìm thấy cây, chuyển hướng với thông báo lỗi
    if (!tree) {
      return res.redirect("/trees?message=Khong+tim+thay+san+pham");
    }

    // Render form chỉnh sửa với dữ liệu hiện tại
    return renderForm(res, {
      title: "Cap nhat san pham",
      action: `/trees/${tree._id}/update`,
      submitLabel: "Luu thay doi",
      formHeading: "Chinh sua san pham",
      formDescription: "Cap nhat thong tin san pham theo du lieu moi nhat.",
      activePage: "edit",
      formData: {
        treename: tree.treename,
        description: tree.description,
        image: tree.image || DEFAULT_IMAGE,
      },
      treeId: tree._id.toString(),
    });
  } catch (error) {
    // Xử lý lỗi và chuyển hướng với thông báo lỗi
    return res.redirect(`/trees?message=${encodeURIComponent(getErrorMessage(error))}`);
  }
});

// Route xử lý cập nhật cây (POST)
app.post("/trees/:id/update", async (req, res) => {
  // Chuẩn hóa dữ liệu đầu vào
  const { treename, description, image } = normalizeTreeInput(req.body);

  // Validation: kiểm tra tên và mô tả có rỗng không
  if (!treename || !description) {
    return renderForm(res, {
      statusCode: 400,
      title: "Cap nhat san pham",
      action: `/trees/${req.params.id}/update`,
      submitLabel: "Luu thay doi",
      formHeading: "Chinh sua san pham",
      formDescription: "Cap nhat thong tin san pham theo du lieu moi nhat.",
      activePage: "edit",
      treeId: req.params.id,
      formData: { treename, description, image },
      error: "Ten san pham va mo ta la bat buoc.",
    });
  }

  try {
    // Cập nhật cây trong database
    const updatedTree = await Tree.findByIdAndUpdate(
      req.params.id,
      {
        treename,
        description,
        image: image || DEFAULT_IMAGE,
      },
      { new: true } // Trả về document đã cập nhật
    );

    // Nếu không tìm thấy cây để cập nhật
    if (!updatedTree) {
      return res.redirect("/trees?message=Khong+tim+thay+san+pham");
    }

    // Chuyển hướng về danh sách với thông báo thành công
    return res.redirect("/trees?message=Cap+nhat+san+pham+thanh+cong");
  } catch (error) {
    // Xử lý lỗi và hiển thị lại form với thông báo lỗi
    return renderForm(res, {
      statusCode: 400,
      title: "Cap nhat san pham",
      action: `/trees/${req.params.id}/update`,
      submitLabel: "Luu thay doi",
      formHeading: "Chinh sua san pham",
      formDescription: "Cap nhat thong tin san pham theo du lieu moi nhat.",
      activePage: "edit",
      treeId: req.params.id,
      formData: { treename, description, image },
      error: getErrorMessage(error),
    });
  }
});

// ==================== ROUTE XÓA CÂY ====================

// Route xóa một cây cụ thể
app.post("/trees/:id/delete", async (req, res) => {
  try {
    // Xóa cây theo ID
    const deletedTree = await Tree.findByIdAndDelete(req.params.id);

    // Nếu không tìm thấy cây để xóa
    if (!deletedTree) {
      return res.redirect("/trees?message=Khong+tim+thay+san+pham");
    }

    // Chuyển hướng về danh sách với thông báo thành công
    return res.redirect("/trees?message=Xoa+san+pham+thanh+cong");
  } catch (error) {
    // Xử lý lỗi và chuyển hướng với thông báo lỗi
    return res.redirect(`/trees?message=${encodeURIComponent(getErrorMessage(error))}`);
  }
});

// Hàm xử lý xóa nhiều cây được chọn
const deleteSelectedTrees = async (req, res) => {
  try {
    // Lấy danh sách ID được chọn từ form
    const rawIds = req.body.selectedTreeIds;
    const selectedTreeIds = Array.isArray(rawIds) ? rawIds : rawIds ? [rawIds] : [];

    // Kiểm tra có chọn cây nào không
    if (!selectedTreeIds.length) {
      return res.redirect("/trees?message=Vui+long+chon+san+pham+can+xoa");
    }

    // Lọc ra các ID hợp lệ (định dạng ObjectId của MongoDB)
    const validIds = selectedTreeIds.filter((id) => mongoose.Types.ObjectId.isValid(id));

    // Kiểm tra có ID hợp lệ nào không
    if (!validIds.length) {
      return res.redirect("/trees?message=Khong+co+san+pham+hop+le+de+xoa");
    }

    // Xóa nhiều cây cùng lúc
    const result = await Tree.deleteMany({ _id: { $in: validIds } });

    // Chuyển hướng với thông báo số lượng cây đã xóa
    return res.redirect(`/trees?message=Da+xoa+${result.deletedCount}+san+pham+duoc+chon`);
  } catch (error) {
    // Xử lý lỗi và chuyển hướng với thông báo lỗi
    return res.redirect(`/trees?message=${encodeURIComponent(getErrorMessage(error))}`);
  }
};

// Route xóa nhiều cây được chọn (hai endpoint cho linh hoạt)
app.post("/trees/delete-selected", deleteSelectedTrees);
app.post("/trees/delete-selected/", deleteSelectedTrees);

// Route xóa tất cả cây (reset database)
app.post("/trees/reset", async (req, res) => {
  // Xóa tất cả cây trong collection
  await Tree.deleteMany({});

  // Chuyển hướng với thông báo thành công
  return res.redirect("/trees?message=Da+xoa+toan+bo+san+pham");
});

// Khởi động server
app.listen(PORT, () => {
  console.log(`Tree Shop running at http://localhost:${PORT}`);
});
