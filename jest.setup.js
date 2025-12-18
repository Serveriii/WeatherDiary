jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

// NetInfo is used by the sync hook; keep it stable in tests.
jest.mock("@react-native-community/netinfo", () => ({
  addEventListener: () => () => {},
}));
