const User = require("../models/User");

async function adminMiddleware(req, res, next) {
        // 1. Look up the user using the id from req.user
         const currentUser = await User.findById(req.user.id); 
        // 2. If no user came back -> 401, return
        if(!currentUser){
            return res.status(401).json({message:"User not found!"});
        }  
        // 3. If the user's role is not "admin" -> 403, return
        if(currentUser.role !== "admin"){
            return res.status(403).json({message:"User is not admin"});
        }
        // 4. Otherwise -> next()
        next();
}

module.exports = adminMiddleware;