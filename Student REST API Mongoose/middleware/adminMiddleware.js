const User = require("../models/User");

async function adminMiddleware(req, res, next) {
    try {
        // 1. Look up the user using the id from req.user
         const currentUser = await User.findById(req.user.id); 
        // 2. If no user came back -> 401, return
        if(!currentUser){
            return res.status(401).json({error:"User not found!"});
        }  
        // 3. If the user's role is not "admin" -> 403, return
        if(currentUser.role !== "admin"){
            return res.status(403).json({error:"User is not admin"});
        }
        // 4. Otherwise -> next()
        next();
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Authorization failed" });
    }
}

module.exports = adminMiddleware;