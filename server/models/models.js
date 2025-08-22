const sequelize = require("../db.js");
const {DataTypes} = require("sequelize");


const User = sequelize.define("users", {
    id: {type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false},
    username: {type: DataTypes.STRING, allowNull: false, unique: true},
    password: {type: DataTypes.STRING, allowNull: false},
    role: {
        type: DataTypes.ENUM,
        values: ['USER', 'ADMIN'],
        allowNull: false,
        defaultValue: 'USER'
    },
    first_name: {type: DataTypes.STRING, allowNull: false},
    last_name: {type: DataTypes.STRING, allowNull: false},
    email: {type: DataTypes.STRING, allowNull: false, unique: true},
    phone: {type: DataTypes.STRING, allowNull: false, unique: true}
});


const Brand = sequelize.define("brands", {
    id: {type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false},
    title: {type: DataTypes.STRING, allowNull: false, unique: true},
})

const Model = sequelize.define("models", {
    id: {type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false},
    title: {type: DataTypes.STRING, allowNull: false}
})

const Generation = sequelize.define("generation", {
    id: {type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false},
    title: {type: DataTypes.STRING, allowNull: false},
    start_year: {type: DataTypes.INTEGER, allowNull: false},
    end_year: {type: DataTypes.INTEGER, allowNull: false},
})

const Car = sequelize.define("cars", {
    id: {type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false},
    price: {type: DataTypes.INTEGER},
    year: {type: DataTypes.INTEGER, allowNull: false},
    horses: {type: DataTypes.INTEGER, allowNull: false},
    vin: {type: DataTypes.STRING, allowNull: false, unique: true},
    mileage: {type: DataTypes.INTEGER, allowNull: false},
    capacity: {type: DataTypes.FLOAT, allowNull: false},
    handlebar:{
        type: DataTypes.ENUM,
        values: ['left', 'right'],
        allowNull: false,
    },
    body: {
        type: DataTypes.ENUM,
        values: ['sedan', 'hatchback','universal', 'coupe','cabriolet','minivan','suv'],
        allowNull: false,
    },
    transmission : {
        type: DataTypes.ENUM,
        values: ['automatic', 'robot','variate', 'manual'],
        allowNull: false,
    },
    wheel: {
        type: DataTypes.ENUM,
        values: ['front', 'back','all'],
        allowNull: false,
    },
    fuel: {
        type: DataTypes.ENUM,
        values: ['petrol', 'diesel','hybrid','electric'],
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM,
        values: ['available', 'maintenance','sold'],
        allowNull: false,
        defaultValue: 'available',
    },
    img: {type: DataTypes.STRING, allowNull: false},
    description: {type: DataTypes.STRING},
})

const Reserve = sequelize.define("reserves", {
    id: {type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false},
    start_date: {type: DataTypes.DATE, allowNull: false},
    end_date: {type: DataTypes.DATE, allowNull: false},
    status: {
        type: DataTypes.ENUM,
        values: ['booked', 'expired', 'completed'],
        allowNull: false,
        defaultValue: 'booked'
    }
}, {
    indexes: [
        {
            unique: true,
            fields: ['car_id', 'start_date', 'end_date'],
        },
        {
            unique: true,
            fields: ['user_id', 'start_date', 'end_date'],
        }
    ]
});


const Part = sequelize.define("parts", {
    id: {type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false},
    name: {type: DataTypes.STRING, allowNull: false, unique: true},
    price: {type: DataTypes.INTEGER, allowNull: false}
})

const Maintenance = sequelize.define("maintenances", {
    id: {type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false},
    count: {type: DataTypes.INTEGER, allowNull: false},
    install_date: {
  type: DataTypes.DATE,
  allowNull: false,
  defaultValue: DataTypes.NOW
},
})

const MaintenancePart = sequelize.define('maintenance_part', {
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  priceAtInstall: {
    type: DataTypes.FLOAT,
    allowNull: false
  }
});

Car.hasMany(Maintenance, { foreignKey: 'car_id', onDelete: 'CASCADE' });
Maintenance.belongsTo(Car, { foreignKey: 'car_id' });

Brand.hasMany(Car, { foreignKey: 'brand_id', onDelete: 'CASCADE' });
Car.belongsTo(Brand, { foreignKey: 'brand_id' });

Brand.hasMany(Model, { foreignKey: 'brand_id', onDelete: 'CASCADE' });
Model.belongsTo(Brand, { foreignKey: 'brand_id' });

Model.hasMany(Car, { foreignKey: 'model_id', onDelete: 'CASCADE' });
Car.belongsTo(Model, { foreignKey: 'model_id' });

User.hasMany(Reserve, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Reserve.belongsTo(User, { foreignKey: 'user_id' });

Car.hasMany(Reserve, { foreignKey: 'car_id', onDelete: 'CASCADE' });
Reserve.belongsTo(Car, { foreignKey: 'car_id' });

Model.hasMany(Generation, { foreignKey: 'model_id', onDelete: 'CASCADE' })
Generation.belongsTo(Model, { foreignKey: 'model_id' });

Generation.hasMany(Car, { foreignKey: 'generation_id', onDelete: 'CASCADE'});
Car.belongsTo(Generation, { foreignKey: 'generation_id' });

Part.belongsToMany(Maintenance, { through: MaintenancePart });
Maintenance.belongsToMany(Part, { through: MaintenancePart });



module.exports = {
    User, Brand, Car, Part, Maintenance,Model,Reserve, Generation, MaintenancePart
};
