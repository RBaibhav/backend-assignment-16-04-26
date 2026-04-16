import { DataTypes, Model, type DataType } from "sequelize";
import sequelize from "../config/postgres.js";


interface UserAtrributes {
  id: string
  email: string
  password: string
}

interface UserCreationAttributes {
  email: string;
  password: string;
}

class User extends Model<UserAtrributes, UserCreationAttributes> implements UserAtrributes {
  declare id: string;
  declare email: string;
  declare password: string;
}

User.init({
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  }, 
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  }
}, {sequelize, modelName: "User", timestamps: true, underscored: false})


export default User;