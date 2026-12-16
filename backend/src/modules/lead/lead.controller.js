import Lead from "./lead.model.js";
import Organization from "../organization/organization.models.js";
import ApiError from "../../utils/ApiError.js";

export const createLead = async (req, res, next) => {
    
    try{          
        const { orgId } = req.params;
    
        const organizationExists = await Organization.findById(orgId);

        if (!organizationExists) {
            return next(new ApiError(404, "Organization not found"));
        }

        const {leadData} = req.body;

        const newLead = new Lead({
            ...leadData,
            organization: orgId,
        });

        await newLead.save();
      
        res.status(201).json({
            success: true,
            message: "Lead created successfully",
            lead: newLead,
        });
    
      } catch(err){
           console.log(err)
      }


}


export const getLeads  = async (req, res, next) => {
 
     try{

        const { orgId } = req.params;

        const organizationExists = await Organization.findById(orgId);

        if (!organizationExists) {
            return next(new ApiError(404, "Organization not found"));
        }

        const leads = await Lead.find({ organization: orgId});

        res.status(200).json({
            success: true,
            leads,
        });

     } catch(err){
        console.log(err)
     } 

}

export const getLeadById = async (req, res, next) => {
    try {
        const { orgId, leadId } = req.params;

        const organizationExists = await Organization.findById(orgId);

        if (!organizationExists) {
            return next(new ApiError(404, "Organization not found"));
        }

        const lead = await Lead.findById(leadId);

        if (!lead) {
            return next(new ApiError(404, "Lead not found"));
        }

        res.status(200).json({
            success: true,
            lead,
        });
    } catch (err) {
        console.log(err);
    }
};


 export const updateLead = async (req, res, next) => {
  
    try{
        
        const {lead, orgId} = req.params      

        const {updateLeadData} = req.body;

        const organizationExists = await Organization.findById(orgId);

        if (!organizationExists) {
            return next(new ApiError(404, "Organization not found"));
        }

        const updatedLead = await Lead.findByIdAndUpdate(lead, updateLeadData,{ new: true });

        res.status(200).json({
            success: true,
            lead: updatedLead,
        });

    } catch(err){
        console.log(err)
    }

 }