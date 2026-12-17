using System;

public sealed class ClientTag
{
    public int         CtagId { get; set; }
    public int?        CtagShopId { get; set; }
    public int?        CtagClientId { get; set; }
    public int?        CtagLabelId { get; set; }
    public string?     CtagValue { get; set; }
    public short?      CtagHidden { get; set; }
}

public sealed class Clients
{
    public int         CliId { get; set; }
    public int?        CliShopId { get; set; }  // → shop.shop_id
    public string?     CliName { get; set; }
    public short?      CliHidden { get; set; }
}

public sealed class Events
{
    public int         EvnId { get; set; }
    public int?        EvnShopId { get; set; }
    public int?        EvnItemId { get; set; }  // → item.item_id
    public DateOnly?   EvnDate { get; set; }
    public int?        EvnSrvId { get; set; }  // → services.srv_id
    public decimal?    EvnMeasure { get; set; }
    public decimal?    EvnPrice { get; set; }
    public decimal?    EvnTotal { get; set; }
    public string?     EvnUnit { get; set; }
    public string?     EvnComment { get; set; }
    public int?        EvnWrkId { get; set; }  // → workers.wrk_id
    public int?        EvnUsrId { get; set; }  // → users.usr_id
    public DateTime    EvnCreated { get; set; }
    public short?      EvnHidden { get; set; }
}

public sealed class Item
{
    public int         ItemId { get; set; }
    public int?        ItemShopId { get; set; }
    public int         ItemClientId { get; set; }
    public string?     ItemName { get; set; }
    public short?      ItemHidden { get; set; }
}

public sealed class ItemTag
{
    public int         ItagId { get; set; }
    public int?        ItagShopId { get; set; }
    public int?        ItagItemId { get; set; }  // → item.item_id
    public int?        ItagLabelId { get; set; }  // → labels.lbl_id
    public string?     ItagValue { get; set; }
    public short?      Column1 { get; set; }
}

public sealed class Labels
{
    public int         LblId { get; set; }
    public int?        LblShopId { get; set; }
    public string?     LblTable { get; set; }
    public int?        LblListorder { get; set; }
    public string?     LblLabel { get; set; }
    public string      LblValueType { get; set; } = null!;
    public decimal     LblValueLen { get; set; }
    public short?      LblHidden { get; set; }
}

public sealed class Services
{
    public int         SrvId { get; set; }
    public int?        SrvShopId { get; set; }
    public string?     SrvName { get; set; }
    public decimal?    SrvMeasure { get; set; }
    public decimal?    SrvPrice { get; set; }
    public string?     SrvUnit { get; set; }
    public short?      SrvHidden { get; set; }
}

public sealed class Shop
{
    public int         ShopId { get; set; }
    public string      ShopName { get; set; } = null!;
    public short?      ShopHidden { get; set; }
}

public sealed class ShopTags
{
    public int         StagId { get; set; }
    public int?        StagShopId { get; set; }  // → shop.shop_id
    public int?        StagLabelId { get; set; }
    public string?     StagParamname { get; set; }
    public string?     StagValue { get; set; }
    public short?      StagHidden { get; set; }
}

public sealed class Tables
{
    public string      TblId { get; set; } = null!;
    public string?     TblName { get; set; }
    public string?     TblComment { get; set; }
}

public sealed class Users
{
    public int         UsrId { get; set; }
    public int         UsrShopId { get; set; }
    public int         UsrRank { get; set; }
    public string      UsrName { get; set; } = null!;
    public string?     UsrEmail { get; set; }
    public string?     UsrLongname { get; set; }
    public string?     UsrPhone { get; set; }
    public string?     UsrPwdReminder { get; set; }
    public string?     UsrPwd { get; set; }
    public int?        UsrExpire { get; set; }
    public DateTime?   UsrCreated { get; set; }
    public string?     UsrComment { get; set; }
    public short?      UsrHidden { get; set; }
}

public sealed class Workers
{
    public int         WrkId { get; set; }
    public int?        WrkShopId { get; set; }
    public string?     WrkName { get; set; }
    public string?     WrkJobTitle { get; set; }
    public short?      WrkHidden { get; set; }
    public string?     WrkComment { get; set; }
}
