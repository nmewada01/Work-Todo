const getLocalData = (key) => {
  if (key) {
    const data = localStorage.getItem(key);
    return data;
  }
};

const saveLocalData = (key, value) => {
  if (key && value) {
    localStorage.setItem(key, value);
  }
};

const removeLocalData = (key) => {
  if (key) {
    localStorage.removeItem(key);
  }
};

export { getLocalData, removeLocalData, saveLocalData };
