App({
  globalData: {
    // Current operator — in a real deployment this comes from tt.getUserInfo /
    // the server session. Used to decide who "handled" an alarm.
    user: {
      id: 'u_operator',
      name: 'Field Operator',
    },
  },

  onLaunch() {
    // Nothing to bootstrap for the mock build; hook real auth here later.
  },
});
