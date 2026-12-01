import PropertyController from './PropertyController'
import ArchivedPropertyController from './ArchivedPropertyController'
import UserController from './UserController'
import RoleController from './RoleController'
import Settings from './Settings'

const Controllers = {
    PropertyController: Object.assign(PropertyController, PropertyController),
    ArchivedPropertyController: Object.assign(ArchivedPropertyController, ArchivedPropertyController),
    UserController: Object.assign(UserController, UserController),
    RoleController: Object.assign(RoleController, RoleController),
    Settings: Object.assign(Settings, Settings),
}

export default Controllers