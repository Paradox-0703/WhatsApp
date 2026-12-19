const ImageKit = require('@imagekit/nodejs');

const getImageKit = () => {
    if (!process.env.IMAGEKIT_PRIVATE_KEY) {
        return null;
    }

    return new ImageKit({
        privateKey: process.env.IMAGEKIT_PRIVATE_KEY
    });
};

module.exports = getImageKit;
