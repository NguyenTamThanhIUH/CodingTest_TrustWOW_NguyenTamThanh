/**

 * @param {string} text - The comment content.
 * @param {boolean} shouldFail - Whether the mock API should simulate a failure.
 * @returns {Promise<Object>} The server-saved comment object or an error.
 */
export const createCommentApi = (text, shouldFail = false) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) {
        reject(new Error("Không thể gửi bình luận. Kết nối máy chủ bị gián đoạn."));
      } else {
        resolve({
          id: `srv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          text: text.trim(),
          author: {
            name: "Tam Thanh (Server)",
            avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=TamThanh",
            role: "Server Admin"
          },
          createdAt: new Date().toISOString(),
          status: 'success'
        });
      }
    }, 1000);
  });
};
