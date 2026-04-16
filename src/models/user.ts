import { DataTypes, Model, type DataType } from "sequelize";
import sequelize from "../config/postgres.js";


interface UserAtrributes {
  id: string
  email: string
  password: string
}

class User extends Model<UserAtrributes> implements UserAtrributes {
  public id!: string;
  public email!: string;
  public password!: string;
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
}, {sequelize, modelName: "User"})


export default User;