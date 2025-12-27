const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// تسجيل حساب جديد عادي (Email/Password)
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. التأكد هل الإيميل موجود قبل كده؟
    const emailExist = await User.findOne({ email });
    if (emailExist) return res.status(400).json({ message: 'البريد الإلكتروني مسجل بالفعل' });

    // 2. تشفير الباسورد
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. إنشاء المستخدم
    const user = new User({
      name,
      email,
      password: hashedPassword
    });

    const savedUser = await user.save();
    res.status(201).json({ message: 'تم إنشاء الحساب بنجاح' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// تسجيل الدخول العادي
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. البحث عن المستخدم
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });

    // 2. التحقق من الباسورد (لو ملوش باسورد يبقى مسجل بجوجل)
    if (!user.password) return res.status(400).json({ message: 'يرجى تسجيل الدخول باستخدام جوجل' });

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });

    // 3. إنشاء التوكن
    const token = jwt.sign({ _id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    
    res.header('auth-token', token).json({ token, role: user.role, name: user.name });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// تسجيل الدخول بجوجل
exports.googleLogin = async (req, res) => {
    try {
        const { tokenId } = req.body; // التوكن ده هيجي من الانجولار
        
        // التحقق من التوكن مع سيرفرات جوجل
        const verify = await client.verifyIdToken({
            idToken: tokenId,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        
        const { email_verified, email, name, sub } = verify.getPayload(); // sub هو الـ googleId

        if(email_verified) {
            // البحث هل المستخدم موجود؟
            let user = await User.findOne({ email });

            if(user) {
                // المستخدم موجود -> نعمل تسجيل دخول
                // تحديث الـ googleId لو مش موجود (لدمج الحسابات)
                if(!user.googleId) {
                    user.googleId = sub;
                    await user.save();
                }
            } else {
                // المستخدم جديد -> نعمل حساب جديد
                user = new User({
                    name, 
                    email, 
                    googleId: sub
                    // مفيش باسورد هنا
                });
                await user.save();
            }

            // إنشاء التوكن الخاص بالمنصة بتاعتنا
            const token = jwt.sign({ _id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
            res.json({ token, role: user.role, name: user.name });
        } else {
            return res.status(400).json({ message: 'فشل التحقق من بريد جوجل' });
        }

    } catch (err) {
        res.status(500).json({ message: 'حدث خطأ أثناء التسجيل بجوجل', error: err.message });
    }
}