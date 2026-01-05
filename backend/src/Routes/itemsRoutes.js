import express from "express"
import Item from "../models/items.js"


const itemsRouter = express.Router();

itemsRouter.get("/", async (req,res)=>
{
       try {
            const items= await Item.find({})
            res.status(200).json(items)
       } 
       catch (error) {
            console.error("Error in get items",error)
            res.status(500).json({message: "Internal server error"})
        }
});

itemsRouter.post("/",async (req,res)=>
{
    try{
        const newItem= Item(req.body);
        await newItem.save();
        res.status(201).json({message: "New item created successfully"});   
    }
    catch(error){
        console.error("Error creating item",error);

        if(error.code=11000)
        {
            return res.status(400).json({message: "Item already exists"});
        }
        
        res.status(400).json({message: "Invalid item data", error: error.message});
    }
});

itemsRouter.put("/:id",(req,res)=>
{
    try{

    }
    catch(error){

    }
});

itemsRouter.delete("/:id",async (req,res)=>
{
    try {
      const deletedItem = await Item.findByIdAndDelete(req.params.id);    

      if (!deletedItem) {
        return res.status(404).json({ message: "Item not found" });
      }   

      res.status(200).json({
        message: "Item deleted successfully",
        item: deletedItem
      });
    } catch (error) {
      console.error("Error deleting item:", error);
      res.status(500).json({
        message: "Failed to delete item",
        error: error.message
      });
    }  
});

export default itemsRouter;