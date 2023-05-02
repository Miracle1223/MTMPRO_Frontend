import socketIO from "socket.io-client";

export const getSocket = (userId) => {
  if (userId) {
    return socketIO.connect(
      `${process.env.VUE_APP_BASE_API_URL}/notifications`,
      {
        transports: ['polling'],
        withCredentials: true,
        query: { userId },
      }
    );
  }
};
