const fs = require("fs");
async function fetchData(){
try {
  await fs.promises.unlink("nahi-hai.jpg");
} catch (err) {
  if (err.code !== 'ENOENT') {
    console.error('File delete karne mein asli error aaya:', err);
  }
  else{
    console.error(err);
  }
}
}
fetchData();
