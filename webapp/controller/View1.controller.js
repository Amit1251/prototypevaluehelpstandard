sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/SearchField",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/resource/ResourceModel",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Sorter",
    'sap/ui/model/type/String',
    'sap/m/ColumnListItem',
    'sap/m/Label',
    'sap/ui/table/Column',
    'sap/m/Text',
    "sap/ui/comp/filterbar/FilterBar",
    "sap/ui/comp/filterbar/FilterGroupItem",
    "sap/m/Input",
    "sap/ui/comp/valuehelpdialog/ValueHelpDialog",
    "sap/m/MessageBox",

], (Controller,
    SearchField,
    Filter,
    FilterOperator,
    ResourceModel,
    JSONModel,
    Sorter,
    TypeString, ColumnListItem, Label, UIColumn, Text, FilterBar,FilterGroupItem,Input,ValueHelpDialog,MessageBox) => {
    "use strict";

    return Controller.extend("prototypevaluehelpstandard.controller.View1", {
        onInit() {
            this.pFilter ="Sales Representative"
        },


        onValueHelp(oEvent) {
            var oSource = oEvent.getSource(),
                sName = oSource.getName(),
                // sPath, sKey, sDescKey, aColumns, bMulti = true, aFilters = [];
                sPath, sKey, sDescKey, aColumns, bMulti = false, aFilters = [];
            this._oMultiInput = oSource;
            switch (sName) {
                // case this.getOwnerComponent().getModel("i18n").getResourceBundle().getText("Plant"):
                case "Plant":
                    // Bind ValueHelp to Northwind OData Employees entity.
                    sPath = "/Employees";
                    sKey = "FirstName";
                    sDescKey = "FirstName";
                    aColumns = [{
                        label: "FirstName",
                        key: "FirstName"
                    },
                    {
                        label: "LastName",
                        key: "LastName"

                    }
                ];

                  
                    break;
                case "Second":
                    // Bind ValueHelp to Northwind OData Employees entity.
                    sPath = "/Employees";
                    sKey = "Title";
                    sDescKey = "Title";
                    aColumns = [{
                        label: "FirstName",
                        key: "FirstName"
                    },
                    {
                        label: "Title",
                        key: "Title"

                    },
                    {
                        label: "City",
                        key: "City"

                    }
                ];
                aFilters.push(new Filter({
                    path: "Title",
                    operator: FilterOperator.EQ,
                    value1: this.pFilter
                }));

                  
                    break;
                default:
                    // Default case if needed
                    return;

            }

            this.openHelpDialog(sName, sKey, sDescKey, aColumns, sPath, bMulti, aFilters);
        },

        openHelpDialog(sName, sKey, sDescKey, aColumns, sPath, bMulti, aTFilters) {
            var oBasicSearchField = new SearchField(),
                oFilterBar = new FilterBar({
                    advancedMode: true,
                    search: this.getView().getController().onVHFilterBarSearch.bind(this),
                    isRunningInValueHelpDialog: true
                }),
                aFilters = aColumns.map(oCol => {
                    let oFilterGroupItem = new FilterGroupItem({
                        groupName: "__$INTERNAL$",
                        name: oCol.key,
                        label: oCol.label,
                        visibleInFilterBar: true
                    });
                    oFilterGroupItem.setControl(new Input({
                        name: oCol.key,
                        submit: (oEvt) => {
                            // oBasicSearchField is in scope above; use its value and trigger the filterBar search
                            // oBasicSearchField.setValue(oEvt.getParameter("value"));
                            oFilterBar.search();
                        }
                    }));
                    return oFilterGroupItem;
                });
            aFilters.forEach(oFilterGroupItem => {
                oFilterBar.addFilterGroupItem(oFilterGroupItem)
            });
            oFilterBar.setFilterBarExpanded(false);
            oFilterBar.setBasicSearch(oBasicSearchField);
 
            // Trigger filter bar search when the basic search is fired
            oBasicSearchField.attachSearch(() => {
                oFilterBar.search();
            });
            // Trigger filter bar search when 
            if (!this._valueHelpDialog) {
                this._valueHelpDialog = new ValueHelpDialog({
                    title: sName,
                    ok: this.getView().getController().onValueHelpOkPress.bind(this),
                    cancel: this.getView().getController().onValueHelpCancelPress.bind(this),
                    afterClose: this.getView().getController().onValueHelpAfterClose.bind(this),
                    supportRanges: bMulti,
                    key: sKey,
                    descriptionKey: sDescKey,
                    tokenDisplayBehaviour: "descriptionOnly",
                    supportMultiselect: bMulti
                });
 
                this._valueHelpDialog.setFilterBar(oFilterBar);
                if (bMulti) {
                    this._valueHelpDialog.setRangeKeyFields([{
                        label: sKey,
                        key: sKey,
                        type: "string",
                        typeInstance: new TypeString({}, {
                            maxLength: 7
                        })
                    }]);
                }
                this.getView().addDependent(this._valueHelpDialog);
            }
            this._valueHelpDialog.getTableAsync().then((oTable) => {

                // set the model for the table: prefer the Northwind ODataModel if available
                oTable.setModel(this._vhODataModel || this.getOwnerComponent().getModel("ValueHelpModel"));
 
                // For Desktop and tabled the default table is sap.ui.table.Table
                if (oTable.bindRows) {
                    oTable.bindAggregation("rows", {
                        path: sPath,
                        filters: aTFilters,
                        events: {
                            dataReceived: function () {
                                this._valueHelpDialog.update();
                            }.bind(this)
                        }
                    });
                    // oTable.filter(aTFilters);
 
                    aColumns.forEach(oCol => {
                        let oColumn = new UIColumn({
                            label: new Label({ text: oCol.label }),
                            template: new Text({
                                wrapping: false,
                                text: `{${oCol.key}}`
                            })
                        });
                        oColumn.data({
                            fieldName: oCol.key
                        });
                        oTable.addColumn(oColumn);
                    })
                }
 
                // For Mobile the default table is sap.m.Table
                if (oTable.bindItems) {
 
                    oTable.bindAggregation("items", {
                        path: sPath,
                        filters: aTFilters,
                        template: new ColumnListItem({
                            cells: aColumns.map(oCol => {
                                return new Label({ text: `{${oCol.key}}` })
                            })
                        }),
                        events: {
                            dataReceived: function () {
                                this._valueHelpDialog.update();
                            }.bind(this)
                        }
                    });
 
                    // oTable.filter(aTFilters);
 
                    aColumns.forEach(oCol => {
                        oTable.addColumn(new Column({ header: new Label({ text: `{${oCol.label}}` }) }))
                    })
                }
                this._valueHelpDialog.update();
            });
 
            this._valueHelpDialog.setTokens(this._oMultiInput.getTokens());
            this._valueHelpDialog.open();
        },

        onValueHelpOkPress(oEvent) {
            var aTokens = oEvent.getParameter("tokens");
            // this._oMultiInput.setTokens(aTokens);
            if (aTokens && aTokens.length > 0) {
                // Get the text or key from the first token
                var sText = aTokens[0].getText(); // or .getKey() if you want the key
                this._oMultiInput.setValue(sText);
            } else {
                this._oMultiInput.setValue(""); // Clear if nothing selected
            }
            this._valueHelpDialog.close();
        },
 
        onValueHelpCancelPress() {
            this._valueHelpDialog.close();
        },
 
        onValueHelpAfterClose() {
            this._valueHelpDialog.destroy();
            this._valueHelpDialog = undefined;
        },
      

        //------------------------------------------------------------------------------------------------------------------------------
        onPressBtn:function(){
            var oMI = this.getView().byId("IdPlantOverVw").getValue();
           
           
            MessageBox.information(oMI);

        }

        //------------------------------------------------Custom logic for Filter binding seperate for bASIC Search Feild & Filter Feild -----------------------------------------------------
,
        onVHFilterBarSearch(oEvent) {
            var sSearchValue = oEvent.getSource().getBasicSearchValue(),
                aSelectionSet = oEvent.getParameter("selectionSet"),
                aFilters = [],
                aSFilter,
                oFilter;

            if (sSearchValue && sSearchValue.toString().trim()) {
                // Basic search present -> ignore individual control values, search across all fields
                aSFilter = aSelectionSet.reduce((aResult, oControl) => {
                    var sName = oControl.getName && oControl.getName();
                    if (sName) {
                        aResult.push(new Filter({
                            path: sName,
                            operator: FilterOperator.Contains,
                            value1: sSearchValue
                        }));
                    }
                    return aResult;
                }, []);
                if (aSFilter.length) {
                    aFilters.push(new Filter({
                        filters: aSFilter,
                        and: false
                    }));
                }
            } else {
                // No basic search -> use values from individual filter controls
                aFilters = aSelectionSet.reduce((aResult, oControl) => {
                    var sVal = oControl.getValue && oControl.getValue();
                    var sName = oControl.getName && oControl.getName();
                    if (sVal && sName) {
                        aResult.push(new Filter({
                            path: sName,
                            operator: FilterOperator.Contains,
                            value1: sVal
                        }));
                    }
                    return aResult;
                }, []);
            }

            oFilter = new Filter({
                filters: aFilters,
                and: true
            });
            this._valueHelpDialog.getTableAsync().then((oTable) => {

                if (oTable.bindRows) {
                    oTable.getBinding("rows").filter(oFilter);
                }
                if (oTable.bindItems) {
                    oTable.getBinding("items").filter(oFilter);
                }

                // This method must be called after binding update of the table.
                this._valueHelpDialog.update();
            })

        },

        //---------------------------------------------------------------Standar logic for Value Help--------------------------------------------------------------------------------------------------------------
        // onVHFilterBarSearch(oEvent) {
        //     var sSearchValue = oEvent.getSource().getBasicSearchValue(),
        //         aSelectionSet = oEvent.getParameter("selectionSet"),
        //         aFilters = aSelectionSet.reduce((aResult, oControl) => {
        //             if (oControl.getValue()) {
        //                 aResult.push(new Filter({
        //                     path: oControl.getName(),
        //                     operator: FilterOperator.Contains,
        //                     value1: oControl.getValue()
        //                 }));
        //             }
        //             return aResult;
        //         }, []),
        //         aSFilter,
        //         oFilter;

        //     if (sSearchValue) {
        //         aSFilter = aSelectionSet.reduce((aResult, oControl) => {
        //             aResult.push(new Filter({
        //                 path: oControl.getName(),
        //                 operator: FilterOperator.Contains,
        //                 value1: sSearchValue
        //             }));
        //             return aResult;
        //         }, []);
        //         aFilters.push(new Filter({
        //             filters: aSFilter,
        //             and: false
        //         }))
        //     }
        //     oFilter = new Filter({
        //         filters: aFilters,
        //         and: true
        //     });
        //     this._valueHelpDialog.getTableAsync().then((oTable) => {
 
        //         if (oTable.bindRows) {
        //             oTable.getBinding("rows").filter(oFilter);
        //         }
        //         if (oTable.bindItems) {
        //             oTable.getBinding("items").filter(oFilter);
        //         }
 
        //         // This method must be called after binding update of the table.
        //         this._valueHelpDialog.update();
        //     })

        // },
        //------------------------------------------------------------------------------------------------------

    });
});