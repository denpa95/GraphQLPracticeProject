const {
  GraphQLObjectType,
  GraphQLNonNull,
  GraphQLString,
  GraphQLFloat,
  GraphQLBoolean,
  GraphQLID,
  GraphQLList,
} = require("graphql");
const Product = require("../database/model");

const ProductType = new GraphQLObjectType({
  name: "Product",
  description: "This represents a product in the inventory",
  fields: () => ({
    id: { type: GraphQLNonNull(GraphQLID) },
    title: { type: GraphQLNonNull(GraphQLString) },
    category: { type: GraphQLNonNull(GraphQLString) },
    price: { type: GraphQLNonNull(GraphQLFloat) },
    inStock: { type: GraphQLNonNull(GraphQLBoolean) },
  }),
});

const RootQueryType = new GraphQLObjectType({
  name: "Query",
  description: "Root Query",
  fields: () => ({
    allProducts: {
      type: new GraphQLList(ProductType),
      description: "List of all products",
      resolve: async () => {
        const products = await Product.find();
        return products;
      },
    },
    getProduct: {
      type: ProductType,
      description: "Retrieve product given product ID",
      args: {
        id: { type: GraphQLID },
      },
      resolve: async (parent, args) => {
        const product = await Product.findById(args.id);
        return product;
      },
    },
  }),
});

const RootMutationType = new GraphQLObjectType({
  name: "Mutation",
  description: "Root Mutation",
  fields: () => ({
    addProduct: {
      type: ProductType,
      description: "Add a new product to inventory",
      args: {
        title: { type: GraphQLString },
        category: { type: GraphQLString },
        price: { type: GraphQLFloat },
        inStock: { type: GraphQLBoolean },
      },
      resolve: async (parent, args) => {
        const newProduct = new Product({
          title: args.title,
          category: args.category,
          price: args.price,
          inStock: args.inStock,
        });
        return await newProduct.save();
      },
    },
    deleteProduct: {
      type: GraphQLBoolean,
      description: "Delete a product given ID",
      args: {
        id: {
          type: GraphQLID,
        },
      },
      resolve: async (parent, args) => {
        const product = await Product.findByIdAndDelete(args.id);
        if (!product) {
          return false;
        }
        return true;
      },
    },

    updateProduct: {
      type: ProductType,
      description: "Update product details given the product ID",
      args: {
        id: { type: GraphQLID },
        title: { type: GraphQLString },
        category: { type: GraphQLString },
        price: { type: GraphQLFloat },
        inStock: { type: GraphQLBoolean },
      },
      resolve: async (parent, args) => {
        const updatedProduct = await Product.findByIdAndUpdate(
          args.id,
          {
            $set: {
              ...(args.title && { title: args.title }),
              ...(args.category && { category: args.category }),
              ...(args.price !== undefined && { price: args.price }),
              ...(args.inStock !== undefined && { inStock: args.inStock }),
            },
          },
          { new: true }
        );
        return updatedProduct;
      },
    },
  }),
});

module.exports = { RootQueryType, RootMutationType };
