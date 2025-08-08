const userModel = require('../model/users');
const rolePermissionModel = require('../model/rolePermissions');


// Function to set up the user defaults when the user is created
const userDefaults = async (userId) => {
    // Fetch the user's settings (may be null!)
    const userSettings = await userModel.findUserSettingsById(userId);

    console.log('The user settings are:', userSettings);

    if (!userSettings) {
        console.warn(`User settings not found for userId: ${userId}`);
        return null; // or throw an error
    }

    // Fetch the default clubId
    const clubId = userSettings.defaultClubId || '';

    console.log('The club id is:', clubId);

    if (!clubId) {
        console.warn(`No default clubId found for userId: ${userId}`);
        return null; // or handle this case
    }

    // Fetch the user's role for that club
    const userRole = await userModel.findUserRoleByClubId(userId, clubId);

    console.log("The user role is:", userRole);

    return userRole;
};

// Function to check the permission for the user roles 
const rolePermissions = async (roleId) => {
    const permissions = await rolePermissionModel.findRolePermissionsById(roleId);
    console.log("The role permission object is:", permissions);
    const rolePermissions = permissions.map((p)=> p.permission.name)
    return rolePermissions;
}


module.exports = {
    userDefaults,
    rolePermissions
};
