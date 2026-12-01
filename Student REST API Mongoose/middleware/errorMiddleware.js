function errorMiddleware(err, req, res, next) {
    console.error(err);
    let message;
    let status = err.status || 500;
    if(status<500){
        message = err.message;
    }
    else
    {
        message = "Internal Server Error"
    }
    if (err.name === "CastError" ) {
        status = 400;
        message = "Invalid id format";
    }

    res.status(status).json({ message });
}

module.exports = errorMiddleware;